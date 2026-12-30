window.CC_DEMO = {
"sprint":{"name":"Sprint 26","start":"@-6","end":"@3","goal":"Pilot-ready sign-in, and the first two feeds on the new platform"},
"work":[
{"id":"ICS-100","type":"feature","title":"Single sign-on for all lab services","owner":"Priya Nair","milestone":"Pilot group live","due":"@7"},
{"id":"ICS-200","type":"feature","title":"Data integration platform v2","owner":"Elena Rossi","milestone":"First three feeds cut over","due":"@12"},
{"id":"ICS-300","type":"feature","title":"Self-service reporting","owner":"Dan Hughes","milestone":"Beta open to partner teams","due":"@20"},
{"id":"ICS-110","type":"epic","parent":"ICS-100","title":"Identity provider integration","owner":"Priya Nair"},
{"id":"ICS-120","type":"epic","parent":"ICS-100","title":"Access roles and audit","owner":"Aisha Khan"},
{"id":"ICS-210","type":"epic","parent":"ICS-200","title":"Event ingestion service","owner":"Elena Rossi"},
{"id":"ICS-220","type":"epic","parent":"ICS-200","title":"Legacy feed migration","owner":"Marcus Webb"},
{"id":"ICS-310","type":"epic","parent":"ICS-300","title":"Report builder API","owner":"Dan Hughes"},
{"id":"ICS-320","type":"epic","parent":"ICS-300","title":"Reporting front end","owner":"Tom Okafor"},
{"id":"ICS-111","type":"story","parent":"ICS-110","title":"Register lab services with the identity provider","owner":"Priya Nair","points":5,"sprint":true,"status":"Done","doneOn":"@-5"},
{"id":"ICS-112","type":"story","parent":"ICS-110","title":"Sign-in redirect and session handling","owner":"Priya Nair","points":5,"sprint":true,"status":"In review"},
{"id":"ICS-113","type":"story","parent":"ICS-110","title":"Connect to the production identity tenant","owner":"Tom Okafor","points":3,"sprint":true,"status":"Blocked","blockedBy":"DEP-1","blockedSince":"@-4"},
{"id":"ICS-114","type":"story","parent":"ICS-110","title":"Pilot onboarding guide","owner":"Priya Nair","points":2,"status":"To do"},
{"id":"ICS-121","type":"story","parent":"ICS-120","title":"Map job roles to access groups","owner":"Aisha Khan","points":3,"sprint":true,"status":"Done","doneOn":"@-3"},
{"id":"ICS-122","type":"story","parent":"ICS-120","title":"Audit log of access changes","owner":"Aisha Khan","points":5,"sprint":true,"status":"In progress"},
{"id":"ICS-123","type":"story","parent":"ICS-120","title":"Quarterly access review export","owner":"Aisha Khan","points":3,"status":"To do"},
{"id":"ICS-211","type":"story","parent":"ICS-210","title":"Event schema v2","owner":"Elena Rossi","points":3,"sprint":true,"status":"Done","doneOn":"@-4"},
{"id":"ICS-212","type":"story","parent":"ICS-210","title":"Retry and dead-letter handling","owner":"Elena Rossi","points":5,"sprint":true,"status":"In progress"},
{"id":"ICS-213","type":"story","parent":"ICS-210","title":"Load test at three times peak","owner":"Marcus Webb","points":3,"sprint":true,"status":"To do"},
{"id":"ICS-221","type":"story","parent":"ICS-220","title":"Migrate the bookings feed","owner":"Marcus Webb","points":5,"sprint":true,"status":"Done","doneOn":"@-2"},
{"id":"ICS-222","type":"story","parent":"ICS-220","title":"Migrate the equipment feed","owner":"Marcus Webb","points":5,"sprint":true,"status":"Blocked","blockedBy":"DEP-2","blockedSince":"@-3"},
{"id":"ICS-223","type":"story","parent":"ICS-220","title":"Migrate the site access feed","owner":"Marcus Webb","points":5,"status":"To do"},
{"id":"ICS-311","type":"story","parent":"ICS-310","title":"Report query endpoint","owner":"Dan Hughes","points":5,"sprint":true,"status":"Done","doneOn":"@-1"},
{"id":"ICS-312","type":"story","parent":"ICS-310","title":"Row-level permissions","owner":"Dan Hughes","points":5,"sprint":true,"status":"In progress"},
{"id":"ICS-313","type":"story","parent":"ICS-310","title":"Scheduled report delivery","owner":"Dan Hughes","points":3,"status":"To do"},
{"id":"ICS-321","type":"story","parent":"ICS-320","title":"Report builder screen","owner":"Tom Okafor","points":3,"sprint":true,"status":"In progress"},
{"id":"ICS-322","type":"story","parent":"ICS-320","title":"Accessibility pass on report screens","owner":"Tom Okafor","points":3,"status":"To do"}
],
"meetings":[
{"id":"MTG-1","title":"Team stand-up","start":"@0T09:30","end":"@0T09:45","attendees":["Priya Nair","Tom Okafor","Elena Rossi","Marcus Webb","Aisha Khan","Dan Hughes"],"agenda":"Blockers first, then sprint board."},
{"id":"MTG-2","title":"Architecture review","start":"@0T11:00","end":"@0T11:45","attendees":["Dan Hughes","Elena Rossi","Aisha Khan"],"agenda":"Where to enforce row-level permissions for reporting. Dan presents two options.","prep":true,"links":["DEC-2","DOC-3","ICS-312"]},
{"id":"MTG-3","title":"One to one with Priya","start":"@0T13:30","end":"@0T14:00","attendees":["Priya Nair"],"agenda":"Pilot workload, and cover while Tom is blocked."},
{"id":"MTG-4","title":"Delivery steering group","start":"@0T15:00","end":"@0T16:00","attendees":["Grace Lin","Samuel Price","Joanna Reid"],"agenda":"Pilot date for single sign-on, feed migration progress, reporting beta approvals.","prep":true,"links":["DEC-1","DEP-1","DEP-3","RISK-1"]},
{"id":"MTG-5","title":"Network and Security sync","start":"@1T10:00","end":"@1T10:30","attendees":["Samuel Price","Tom Okafor"],"agenda":"Firewall change for the production identity tenant.","prep":true,"links":["DEP-1","ICS-113"]},
{"id":"MTG-6","title":"Sprint planning prep","start":"@2T14:00","end":"@2T15:00","attendees":["Priya Nair","Elena Rossi","Dan Hughes"],"agenda":"Shape Sprint 27 candidates."},
{"id":"MTG-7","title":"Sprint check-in","start":"@-1T14:00","end":"@-1T14:30","attendees":["Priya Nair","Tom Okafor","Elena Rossi","Marcus Webb","Dan Hughes"],"agenda":"Sprint health.","transcript":"You: Let's go straight to what is stuck.\nTom: The production tenant is still behind the firewall. I raised the change last week and Samuel's team has not given a date.\nYou: Tom, send me the change reference by end of tomorrow and I will take it to Samuel myself.\nPriya: Sign-in redirect is in review. If the tenant is not open soon we could run the pilot against the test tenant with ten people.\nYou: That is a real option. Priya, write up what the ten-person version would and would not prove, one page, before the steering group.\nMarcus: Equipment feed is stopped. Data Services still owe us the field mapping. I can start the load test instead.\nYou: Agreed, Marcus switches to the load test until the mapping arrives.\nElena: Retry handling is about two days from done. I would like someone else to cover support so I can finish it.\nYou: Dan, can you take primary support from tomorrow for two days?\nDan: Yes, as long as the permissions decision is made. I am waiting on that.\nYou: We will settle that at the architecture review."},
{"id":"MTG-8","title":"Incident review: missed overnight import","start":"@-2T11:00","end":"@-2T11:30","attendees":["Elena Rossi","Dan Hughes"],"agenda":"Review of the overnight import failure.","transcript":"Elena: The import failed because the disk filled up. The alert went to a mailbox nobody reads.\nYou: So we found out from a user. What stops that happening again?\nDan: Route the alert to the support channel, and clear temporary files before each run.\nYou: Do both. Dan takes the routing, Elena takes the clean-up. We also agreed imports must fail loudly from now on.","notes":{"summary":"The overnight import failed on a full disk, and the alert went to an unread mailbox, so a user reported it first.","decisions":["Imports must fail loudly rather than skip silently."],"actions":["ACT-8","ACT-13"]}}
],
"actions":[
{"id":"ACT-1","title":"Send the steering group pre-read","owner":"You","due":"@0T14:00","from":"Grace Lin","source":"Outlook","links":["MTG-4"]},
{"id":"ACT-2","title":"Name an owner for the reporting data protection assessment","owner":"You","due":"@1","from":"Joanna Reid","source":"Outlook","links":["DEP-3"]},
{"id":"ACT-3","title":"Review the retry and dead-letter design","owner":"You","due":"@-1","from":"Elena Rossi","source":"Confluence","links":["DOC-5","ICS-212"]},
{"id":"ACT-4","title":"Agree next week's secondary support cover","owner":"You","due":"@2","from":"Support rota","source":"ServiceNow","links":["RISK-4"]},
{"id":"ACT-5","title":"Draft Sprint 27 goals","owner":"You","due":"@3","from":"You","source":"Added by hand"},
{"id":"ACT-6","title":"Confirm the pilot user list with site leads","owner":"Priya Nair","due":"@-2","from":"You","source":"Teams","links":["ICS-100"]},
{"id":"ACT-7","title":"Cost two options for the legacy feed contract","owner":"Marcus Webb","due":"@2","from":"You","source":"Teams","links":["DEC-3"]},
{"id":"ACT-8","title":"Route import alerts to the support channel","owner":"Dan Hughes","due":"@1","from":"You","source":"Meeting","links":["MTG-8"]},
{"id":"ACT-9","title":"Write the rollback plan for the feed cutover","owner":"Elena Rossi","due":"@5","from":"You","source":"Jira","links":["ICS-200"]},
{"id":"ACT-10","title":"Publish the event schema v2 notes","owner":"Elena Rossi","due":"@-4","from":"You","source":"Confluence","status":"Done","doneOn":"@-4"},
{"id":"ACT-11","title":"Approve the bookings feed cutover","owner":"You","due":"@-2","from":"Marcus Webb","source":"Jira","status":"Done","doneOn":"@-2"},
{"id":"ACT-12","title":"Share the quarter roadmap with partner teams","owner":"You","due":"@-3","from":"Grace Lin","source":"Outlook","status":"Done","doneOn":"@-3"},
{"id":"ACT-13","title":"Clear temporary files before each import","owner":"Elena Rossi","due":"@-1","from":"You","source":"Meeting","status":"Done","doneOn":"@-1","links":["MTG-8"]}
],
"decisions":[
{"id":"DEC-1","title":"Hold or move the single sign-on pilot date","due":"@0T15:00","from":"Grace Lin","context":"The production tenant is still blocked by a firewall change with no date. The pilot is due in seven working days.","options":[{"name":"Hold the date with ten people on the test tenant","trade":"Keeps the commitment and proves the sign-in flow, but not production access."},{"name":"Move the pilot by one week","trade":"Proves the real thing, but partner teams have already been told the date."}],"waiting":"The steering group will set the date without your recommendation.","links":["ICS-100","DEP-1","RISK-1"]},
{"id":"DEC-2","title":"Where to enforce row-level permissions","due":"@1","from":"Dan Hughes","context":"Reports must only show rows a person may see. Dan cannot finish the story until this is settled.","options":[{"name":"In the database","trade":"One rule covers every route to the data. Harder to test, and needs a specialist to change."},{"name":"In the reporting API","trade":"Quicker to build and test. Any new route to the data must repeat the rule."}],"waiting":"Row-level permissions slips out of the sprint.","links":["ICS-312","DOC-3","DOC-8"]},
{"id":"DEC-3","title":"Extend legacy feed support with Fernhill Systems","due":"@4","from":"Marcus Webb","context":"The contract ends before the last feed is due to move.","options":[{"name":"Extend by three months","trade":"Covers the migration with slack, at three months' cost."},{"name":"Extend month by month","trade":"Pays only for what is used, at a higher monthly rate."},{"name":"Let it end","trade":"No cost, but no supplier help if an old feed fails."}],"waiting":"Notice terms make a late extension more expensive.","links":["ICS-220","ACT-7"]},
{"id":"DEC-4","title":"Use one event schema for all feeds","due":"@-5","from":"Elena Rossi","context":"Feeds had three different formats.","options":[{"name":"One shared schema","trade":"One set of tests and tools."},{"name":"A schema per feed","trade":"Less upfront work."}],"decided":"One shared schema","decidedOn":"@-5","note":"Simpler to test, and new feeds arrive ready.","links":["DOC-1"]}
],
"messages":[
{"id":"MSG-1","from":"Grace Lin","role":"Head of Engineering","channel":"Teams","at":"@0T08:12","text":"I need your recommendation on the pilot date before steering at 15:00. Partner teams are asking me.","links":["DEC-1"]},
{"id":"MSG-2","from":"Joanna Reid","role":"Information Governance","channel":"Outlook","at":"@-1T16:40","text":"The reporting beta cannot open without a signed data protection assessment, and I still have no named owner on your side. Please confirm by tomorrow.","links":["ACT-2","DEP-3"]}
],
"dependencies":[
{"id":"DEP-1","title":"Firewall change for the production identity tenant","team":"Network and Security","owner":"Samuel Price","asked":"@-7","due":"@-2","lastContact":"@-3","status":"No date given","blocks":["ICS-113"],"feature":"ICS-100"},
{"id":"DEP-2","title":"Field mapping for the equipment feed","team":"Data Services","owner":"Nadia Farouk","asked":"@-8","due":"@-1","lastContact":"@-2","status":"Draft promised","blocks":["ICS-222"],"feature":"ICS-200"},
{"id":"DEP-3","title":"Signed data protection assessment for the reporting beta","team":"Information Governance","owner":"Joanna Reid","asked":"@-4","due":"@8","lastContact":"@-1","status":"Waiting for our named owner","blocks":[],"feature":"ICS-300"},
{"id":"DEP-4","title":"Test accounts for the partner team beta","team":"Partner Support","owner":"Luke Adair","asked":"@-3","due":"@10","lastContact":"@-3","status":"On track","blocks":[],"feature":"ICS-300"}
],
"incidents":[
{"id":"INC-4471","title":"Booking confirmations delayed by up to 40 minutes","priority":2,"service":"Event ingestion","state":"In progress","opened":"@0T07:40","target":"@0T15:40","assignee":"Elena Rossi","impact":"Three sites. Bookings are saved, but confirmations arrive late.","next":"Elena is testing a consumer restart on one site."},
{"id":"INC-4458","title":"Nightly equipment export missing rows","priority":3,"service":"Legacy feeds","state":"New","opened":"@-2T08:15","target":"@1T17:00","assignee":"","impact":"Stock counts are short for one site.","next":"Needs an owner."},
{"id":"INC-4432","title":"Slow report loading at two sites","priority":3,"service":"Reporting","state":"Awaiting supplier","opened":"@-6T10:05","target":"@-1T17:00","assignee":"Dan Hughes","impact":"Reports take over 30 seconds at busy times.","next":"Fernhill Systems to return query traces."},
{"id":"INC-4420","title":"Certificate on a test host is close to expiry","priority":4,"service":"Test environment","state":"Scheduled","opened":"@-8T13:20","target":"@5T17:00","assignee":"Aisha Khan","impact":"No user impact.","next":"Renewal is booked."},
{"id":"INC-4409","title":"Overnight import failed on a full disk","priority":2,"service":"Legacy feeds","state":"Resolved","opened":"@-4T06:50","target":"@-4T14:50","resolvedOn":"@-4","assignee":"Elena Rossi","impact":"Data was one day stale.","next":""}
],
"risks":[
{"id":"RISK-1","title":"Pilot slips if production access is not open this week","likelihood":"High","impact":"High","trend":"Rising","owner":"You","mitigation":"Ten-person pilot on the test tenant.","links":["DEP-1","ICS-100"]},
{"id":"RISK-2","title":"Legacy contract ends before the last feed moves","likelihood":"Medium","impact":"High","trend":"Steady","owner":"Marcus Webb","mitigation":"Extension options being costed.","links":["DEC-3","ICS-220"]},
{"id":"RISK-3","title":"Only one person can change the ingestion service","likelihood":"Medium","impact":"Medium","trend":"Falling","owner":"Elena Rossi","mitigation":"Marcus is pairing on the load test.","links":["ICS-210"]},
{"id":"RISK-4","title":"No secondary support cover next week","likelihood":"High","impact":"Medium","trend":"New","owner":"You","mitigation":"Ask Aisha or Tom to take it.","links":["ACT-4"]}
],
"rota":[
{"week":"This week","primary":"Elena Rossi","secondary":"Dan Hughes"},
{"week":"Next week","primary":"Marcus Webb","secondary":""}
],
"docs":[
{"id":"DOC-1","type":"Decision record","title":"One event schema for all feeds","owner":"Elena Rossi","updated":"@-5","status":"Accepted","body":"We will use one shared event schema for every feed. Each event carries an id, a source, a time, a type and a payload. Feeds with extra fields put them in the payload and register them. We rejected a schema per feed because it tripled the test work. Review if a feed needs more than 20 extra fields."},
{"id":"DOC-2","type":"Decision record","title":"Sign-in through the central identity provider","owner":"Priya Nair","updated":"@-30","status":"Accepted","body":"All lab services sign people in through the central identity provider. Services must not hold their own passwords. Sessions last eight hours and end when the account is disabled. Service accounts are out of scope and are covered by the secrets standard."},
{"id":"DOC-3","type":"Technical design","title":"Row-level permissions for reporting","owner":"Dan Hughes","updated":"@-1","status":"In review","body":"Option one enforces permissions in the database with row policies, so every query is filtered whatever route it takes. Option two filters in the reporting API. Tests on the sample data set showed no noticeable difference in speed. Option one needs a database specialist for changes. Option two leaves direct connections unfiltered. Open question: do any partner tools connect straight to the database?"},
{"id":"DOC-4","type":"Technical design","title":"Feed migration and cutover","owner":"Marcus Webb","updated":"@-9","status":"Approved","body":"Each feed runs old and new side by side for five working days. Counts are compared daily. Cut over when counts match for three days in a row. Rollback is a switch back to the old feed, which stays warm for two weeks. Order: bookings, equipment, site access."},
{"id":"DOC-5","type":"Technical design","title":"Retry and dead-letter handling","owner":"Elena Rossi","updated":"@-3","status":"In review","body":"Failed events are retried five times with growing gaps, then moved to a dead-letter queue. The support engineer sees the queue length and can replay events. Replays must be safe to run twice. Open question: how long to keep dead-letter events, 14 or 30 days."},
{"id":"DOC-6","type":"Standard","title":"API standard","owner":"Architecture group","updated":"@-60","status":"Current","body":"APIs are versioned in the path. Errors return a code, a plain message and a reference. Every endpoint checks permissions on the server. Breaking changes need three months' notice. Each API has a named owner and a published contract."},
{"id":"DOC-7","type":"Standard","title":"Secrets and service accounts","owner":"Network and Security","updated":"@-45","status":"Current","body":"Secrets live in the vault, never in code or tickets. Service accounts have one owner and one purpose. Secrets rotate every 90 days. Report a leaked secret to Security within one hour."},
{"id":"DOC-8","type":"Standard","title":"Data access and personal data","owner":"Information Governance","updated":"@-20","status":"Current","body":"Personal data needs a data protection assessment signed before release. Access follows least privilege, and controls should sit as close to the data as practical. Access to personal data is logged and kept for one year."},
{"id":"DOC-9","type":"Runbook","title":"Event ingestion service","owner":"Elena Rossi","updated":"@-12","status":"Current","body":"If confirmations are late, check the consumer lag first. Restart one consumer at a time and wait for lag to fall before the next. Do not clear the queue, because unsent confirmations would be lost. Escalate to the lead engineer if lag is still growing after 30 minutes."}
]
};
