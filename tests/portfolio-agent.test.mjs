import assert from "node:assert/strict";
import test from "node:test";
import { runPortfolioAgent } from "../app/lib/portfolioAgent.ts";

const question = [{ role: "user", parts: [{ text: "Which project won, and what does it do?" }] }];
const tools = [{ functionDeclarations: [{ name: "get_achievements" }, { name: "get_projects" }] }];

function requestTool(name, id) {
  return { role: "model", parts: [{ thoughtSignature: "opaque", functionCall: { name, id } }] };
}

test("a tool observation informs the next action and the final answer", async () => {
  const awardTurn = requestTool("get_achievements", "award");
  const projectTurn = requestTool("get_projects", "project");
  const records = {
    get_achievements: [{ project: "Example", title: "Finalist" }],
    get_projects: [{ title: "Example", description: "A reading app" }],
  };
  const actions = [];
  const reply = await runPortfolioAgent({
    model: "test", contents: question, tools,
    generate: async ({ contents }) => {
      if (contents.length === 1) return { candidates: [{ content: awardTurn }] };
      const observation = contents.at(-1).parts[0].functionResponse;
      if (observation.id === "award") {
        assert.deepEqual(contents.at(-2), awardTurn);
        assert.equal(observation.response.records[0].project, "Example");
        return { candidates: [{ content: projectTurn }] };
      }
      assert.deepEqual(contents.at(-2), projectTurn);
      assert.equal(observation.id, "project");
      assert.equal(observation.response.records[0].description, "A reading app");
      return { text: "Example, a reading app, was a finalist." };
    },
    runTool: async ({ name, id }) => {
      actions.push(name);
      return { functionResponse: { name, id, response: { records: records[name] } } };
    },
  });
  assert.deepEqual(actions, ["get_achievements", "get_projects"]);
  assert.equal(reply, "Example, a reading app, was a finalist.");
  assert.equal(question.length, 1);
});

test("repeated actions reach a final turn with tools disabled", async () => {
  let actionCount = 0;
  const reply = await runPortfolioAgent({
    model: "test", contents: question, tools,
    generate: async ({ config }) => {
      if (!config.tools) return { text: "No matching award was found." };
      assert.ok(actionCount < 4);
      return { candidates: [{ content: requestTool("get_achievements", String(actionCount)) }] };
    },
    runTool: async ({ name, id }) => {
      actionCount++;
      return { functionResponse: { name, id, response: { records: [] } } };
    },
  });
  assert.equal(actionCount, 4);
  assert.equal(reply, "No matching award was found.");
});
