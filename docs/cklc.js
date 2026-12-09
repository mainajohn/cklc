/*!
 * CKLC reference implementation, v0.1
 * Validates a CKLC terms record, explains it in plain language, and answers
 * "may this AI use happen?" for a given record.
 * Runs in the browser and in Node. No dependencies.
 * Copyright 2026 John Maina. Licensed under the Apache License, Version 2.0.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CKLC = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VERSION = "0.1";
  var USES = {
    ai_training: "AI training",
    ai_retrieval: "AI retrieval and quotation",
    research_tdm: "Non-commercial research text and data mining"
  };
  var DECISIONS = ["allow", "ask", "deny"];
  var ATTRIBUTION = ["required", "requested", "none"];
  var BENEFIT = ["none", "negotiated", "fee", "community_fund"];
  var STATUS = ["active", "suspended", "withdrawn"];

  function isObj(x) { return x !== null && typeof x === "object" && !Array.isArray(x); }
  function isStr(x) { return typeof x === "string" && x.trim().length > 0; }
  function isUrl(x) { return typeof x === "string" && /^https?:\/\/[^\s]+$/i.test(x); }
  function isEmail(x) { return typeof x === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x); }
  function isDate(x) {
    if (typeof x !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(x)) return false;
    var d = new Date(x + "T00:00:00Z");
    return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === x;
  }
  function oneOf(x, list) { return list.indexOf(x) !== -1; }

  /** Check a record. Returns { valid, errors[], warnings[] }. */
  function validate(rec) {
    var errors = [], warnings = [];
    if (!isObj(rec)) return { valid: false, errors: ["The record must be a JSON object."], warnings: [] };

    if (rec.cklc_version !== VERSION) errors.push('cklc_version must be "' + VERSION + '".');

    var c = rec.collection;
    if (!isObj(c)) errors.push("collection is required.");
    else {
      if (!isStr(c.id)) errors.push("collection.id is required (a stable identifier or URL).");
      if (!isStr(c.title)) errors.push("collection.title is required.");
      if (c.url !== undefined && !isUrl(c.url)) errors.push("collection.url must start with http:// or https://.");
    }

    var u = rec.custodian;
    if (!isObj(u)) errors.push("custodian is required.");
    else {
      if (!isStr(u.name)) errors.push("custodian.name is required.");
      if (typeof u.country !== "string" || !/^[A-Z]{2}$/.test(u.country)) errors.push("custodian.country must be a two-letter ISO code such as KE.");
      if (u.url !== undefined && !isUrl(u.url)) errors.push("custodian.url must start with http:// or https://.");
    }

    var k = rec.contact;
    if (!isObj(k)) errors.push("contact is required, so people can ask permission.");
    else {
      var hasEmail = k.email !== undefined, hasUrl = k.url !== undefined;
      if (!hasEmail && !hasUrl) errors.push("contact needs an email or a url.");
      if (hasEmail && !isEmail(k.email)) errors.push("contact.email is not a valid email address.");
      if (hasUrl && !isUrl(k.url)) errors.push("contact.url must start with http:// or https://.");
    }

    if (!oneOf(rec.status, STATUS)) errors.push("status must be one of: " + STATUS.join(", ") + ".");
    if (!isDate(rec.effective_date)) errors.push("effective_date must be a real date written YYYY-MM-DD.");
    if (rec.review_date !== undefined) {
      if (!isDate(rec.review_date)) errors.push("review_date must be a real date written YYYY-MM-DD.");
      else if (isDate(rec.effective_date) && rec.review_date <= rec.effective_date) errors.push("review_date must be after effective_date.");
    }

    var t = rec.terms;
    if (!isObj(t)) errors.push("terms is required.");
    else {
      Object.keys(USES).forEach(function (key) {
        if (!oneOf(t[key], DECISIONS)) errors.push("terms." + key + " must be one of: " + DECISIONS.join(", ") + ".");
      });
      if (!oneOf(t.commercial_use, DECISIONS)) errors.push("terms.commercial_use must be one of: " + DECISIONS.join(", ") + ".");
      if (!oneOf(t.attribution, ATTRIBUTION)) errors.push("terms.attribution must be one of: " + ATTRIBUTION.join(", ") + ".");
      if (!oneOf(t.benefit_sharing, BENEFIT)) errors.push("terms.benefit_sharing must be one of: " + BENEFIT.join(", ") + ".");
      if (t.benefit_sharing_note !== undefined && typeof t.benefit_sharing_note !== "string") errors.push("terms.benefit_sharing_note must be text.");
      if (t.sensitive_knowledge !== undefined && typeof t.sensitive_knowledge !== "boolean") errors.push("terms.sensitive_knowledge must be true or false.");
      var w = t.consent_withdrawal;
      if (!isObj(w) || typeof w.supported !== "boolean") errors.push("terms.consent_withdrawal.supported must be true or false.");
      else if (w.supported && !(Number.isInteger(w.notice_days) && w.notice_days >= 0 && w.notice_days <= 365)) {
        errors.push("terms.consent_withdrawal.notice_days must be a whole number from 0 to 365 when withdrawal is supported.");
      }
    }

    if (rec.governance !== undefined) {
      var g = rec.governance;
      if (!isObj(g)) errors.push("governance must be an object.");
      else {
        if (g.decision_body !== undefined && !isStr(g.decision_body)) errors.push("governance.decision_body must be text.");
        if (g.decision_date !== undefined && !isDate(g.decision_date)) errors.push("governance.decision_date must be a real date written YYYY-MM-DD.");
      }
    }

    // Advice, not errors.
    if (errors.length === 0) {
      if (t.sensitive_knowledge === true && t.ai_training === "allow") warnings.push("Sensitive knowledge is marked, but AI training is 'allow'. Most custodians choose 'ask' or 'deny' here.");
      if (t.consent_withdrawal.supported === false && t.ai_training === "allow") warnings.push("AI training is allowed and consent cannot be withdrawn. Consider supporting withdrawal.");
      if (t.benefit_sharing !== "none" && t.commercial_use === "deny") warnings.push("Benefit-sharing is set but commercial use is denied, so it will never apply.");
      if (t.benefit_sharing === "negotiated" && t.commercial_use === "allow") warnings.push("Benefit-sharing is 'negotiated' but commercial use is 'allow'. Users cannot negotiate without asking; consider setting commercial_use to 'ask'.");
      if (!rec.governance || !rec.governance.decision_body) warnings.push("No governance.decision_body is named. Recording who decided these terms strengthens them.");
    }
    return { valid: errors.length === 0, errors: errors, warnings: warnings };
  }

  /**
   * Answer: may this use happen?
   * req = { use: "ai_training" | "ai_retrieval" | "research_tdm", commercial: boolean }
   * Returns { decision: "allow" | "ask" | "deny" | "invalid", reasons[], conditions[], contact }
   */
  function evaluate(rec, req) {
    var v = validate(rec);
    if (!v.valid) return { decision: "invalid", reasons: ["The record is not valid: " + v.errors[0]], conditions: [], contact: null };
    if (!req || !USES[req.use]) throw new Error("req.use must be one of: " + Object.keys(USES).join(", "));

    var t = rec.terms, reasons = [], conditions = [];
    var contact = rec.contact.email || rec.contact.url;
    var out = function (d) { return { decision: d, reasons: reasons, conditions: conditions, contact: contact }; };

    if (rec.status === "withdrawn") { reasons.push("The custodian has withdrawn consent for AI use of this collection."); return out("deny"); }

    var decision = t[req.use];
    if (decision === "deny") { reasons.push(USES[req.use] + " is not permitted."); return out("deny"); }
    reasons.push(USES[req.use] + " is set to '" + decision + "'.");

    if (rec.status === "suspended") { reasons.push("AI use is suspended while the custodian reviews the terms."); decision = "ask"; }

    if (req.commercial) {
      if (t.commercial_use === "deny") { reasons.push("Commercial use is not permitted."); return out("deny"); }
      if (t.commercial_use === "ask") { reasons.push("Commercial use needs the custodian's permission."); decision = "ask"; }
      if (t.benefit_sharing === "negotiated") { reasons.push("Commercial use requires a negotiated benefit-sharing agreement."); decision = "ask"; }
      else if (t.benefit_sharing === "fee") conditions.push("Pay the fee set by the custodian for commercial use.");
      else if (t.benefit_sharing === "community_fund") conditions.push("Contribute to the community fund named by the custodian.");
      if (t.benefit_sharing !== "none" && t.benefit_sharing_note) conditions.push("Benefit-sharing note: " + t.benefit_sharing_note);
    }

    if (t.sensitive_knowledge === true) { reasons.push("The collection holds sensitive community knowledge, so every AI use needs community approval."); decision = "ask"; }

    if (t.attribution === "required") conditions.push("Credit the custodian and the collection wherever the content is used.");
    else if (t.attribution === "requested") conditions.push("Crediting the custodian is requested.");

    if (t.consent_withdrawal.supported) conditions.push("The custodian may withdraw consent with " + t.consent_withdrawal.notice_days + " days' notice; you must then stop using the content.");

    if (decision === "ask") conditions.unshift("Get written permission from the custodian before use.");
    return out(decision);
  }

  /** Plain-language summary of a valid record (array of sentences). */
  function summarize(rec) {
    var v = validate(rec);
    if (!v.valid) return ["This record is not valid yet. Fix the errors first."];
    var t = rec.terms;
    var word = { allow: "allowed", ask: "allowed only with permission", deny: "not allowed" };
    var lines = [];
    lines.push(rec.custodian.name + " (" + rec.custodian.country + ") sets these terms for \u201C" + rec.collection.title + "\u201D.");
    if (rec.status !== "active") lines.push("Status: " + rec.status + ".");
    Object.keys(USES).forEach(function (k) { lines.push(USES[k] + ": " + word[t[k]] + "."); });
    lines.push("Commercial use: " + word[t.commercial_use] + ".");
    lines.push({ required: "Attribution is required.", requested: "Attribution is requested.", none: "No attribution is asked for." }[t.attribution]);
    lines.push({
      none: "No benefit-sharing is required.",
      negotiated: "Benefit-sharing must be negotiated.",
      fee: "A fee applies to commercial use.",
      community_fund: "Commercial users contribute to a community fund."
    }[t.benefit_sharing]);
    if (t.sensitive_knowledge) lines.push("This collection holds sensitive community knowledge: every AI use needs community approval.");
    lines.push(t.consent_withdrawal.supported ? "Consent can be withdrawn with " + t.consent_withdrawal.notice_days + " days' notice." : "Consent withdrawal is not offered.");
    lines.push("Ask permission: " + (rec.contact.email || rec.contact.url) + ".");
    return lines;
  }

  return { VERSION: VERSION, USES: USES, validate: validate, evaluate: evaluate, summarize: summarize };
});
