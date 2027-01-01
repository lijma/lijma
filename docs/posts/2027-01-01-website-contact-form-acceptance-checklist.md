---
title: "Website contact form acceptance checklist: did sales receive the enquiry?"
slug: website-contact-form-acceptance-checklist
description: "A website launch acceptance test for business owners and project leads: one synthetic enquiry, one named build, actual recipient confirmation and an independent retest."
date: 2027-01-01
author: Marvin
categories:
  - AI工程
  - 产品交付
tags:
  - Floop
  - Website Delivery
  - Contact Form
  - Client Acceptance
  - Project Management
---

A website can look finished, pass design checks, and show a success message when someone submits a contact form.

None of those facts tells a business owner whether the sales team can actually act on the enquiry.

Before a website goes live, I would make one business outcome explicit: a test enquiry from the agreed page reaches the right recipient with enough information to follow up.

<!-- more -->

## The smallest useful website contact form acceptance test

Imagine a fictional business website. The project lead and sales representative agree that the product enquiry form on build V1.3 must send the right product context to the designated test recipient.

In an authorised test environment:

- Submit one clearly labelled fictional enquiry, such as REVIEW-001. Use test contact details, not a customer's data.
- Record the page, deployment/build identifier, time and expected outcome.
- Let the designated recipient verify that the same test record is actually available and understandable.
- If the page says “sent” but the recipient cannot find the test record, record that discrepancy. Don't infer the underlying cause from the success message.

A screenshot or a green test badge is useful evidence of one thing. It isn't evidence of everything downstream.

## Make the feedback repeatable

When a change is needed, a project lead could record it like this:

```text
Build reviewed: V1.3
Page: Product enquiry
Test: Submit REVIEW-001 in the agreed test environment
Expected: the designated recipient receives the same labelled test record with the product context
Actual: the page shows success; the recipient cannot locate the matching record
Retest: repeat the agreed test with a new labelled test ID on V1.4 and have the recipient verify the result
```

This is an illustrative record, not a claim about a real customer or a real defect.

On a project that is changing daily, one preview link is a useful way to see progress. For acceptance, keep the specific deployment or static artifact and its test conditions. If the underlying data is mutable, the URL alone does not freeze it.

Once the recipient verifies the revised outcome, record the result. The team's formal sign-off still belongs in its agreed approval process.

## Where a feedback tool helps

This is one reason I am building Floop: the important thing is not another screenshot or comment. It is the connection between the observation, the version and the retest.

[Floop can keep page feedback associated with a version](https://github.com/lijma/floop-server-doc#start-a-browser-review) and help the delivery team act on it. It cannot verify the sales inbox or replace a customer's business decision. You can keep your existing email or spreadsheet for approval.

If you have one website review coming up, start with one business outcome rather than a complete process overhaul. The free one-project review guide includes a no-login practice entry, a reusable invitation and the option to try a real review on your own authorised project:

- [Create a free review invitation](https://floop-review-brief.malijie727.workers.dev/) (EN/CN templates; no account or form-data upload).
- [One-project review guide](https://lijma.github.io/lijma/examples/floop-delivery-pilot/) (practice locally first, or start a review for your own authorised project).

What is the one result the business owner would need to see before saying “ready to launch”?

*Editorial note: the scenario and test IDs are illustrative; they are not reported customer incidents. Drafted with AI support for MarvinTalk.*
