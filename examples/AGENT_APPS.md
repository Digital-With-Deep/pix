# What every agent app here comes with

An agent app is a small, whole product: people can run it, read how it works and put it on Google Cloud. [`refund-desk/`](refund-desk/) is the first, and a good one to copy.

## The app

- [ ] Runs on Google's Agent Development Kit (ADK) with Gemini.
- [ ] Runs on your computer with no key, with a stand-in for the model that says it is one.
- [ ] Deploys to Google Cloud with one script. Each service has its own account and only the rights it needs, and there are no keys in the code.
- [ ] Uses `@pix-ui/react`, and passes the PIX [agent UI checklist](../plugins/pix-agent-ui/).
- [ ] Holds sample data only, and says so on the page.
- [ ] Code, not the model, decides about money, access and anything that can't be undone.

## The documents, in `docs/`

- [ ] **Technical design:** the need and how we know it holds, the main idea, data, API, security, failures, tests, decisions and what isn't built yet.
- [ ] **Architecture diagram:** every service, who calls whom, and what sits outside.
- [ ] **Sequence diagrams:** the clear case, the case that needs a person, and the worst failure.
- [ ] **State diagram:** the life of the thing it works on.
- [ ] **Runbook:** deploy, look inside, stop everything, go back a version, remove it.

## The pictures

- [ ] A workflow picture near the top of the README that makes sense without the text.
- [ ] Screenshots of the main screen in light, in dark and on a phone.

## The proof

- [ ] Tests run through the real agent kit, and cover a message that tries to give the agent orders.
- [ ] An evaluation set with harder messages than the samples.
- [ ] The documents say what hasn't been tested.
