* Answer short, simple, precise, and free of emojis. Always use `/caveman`. Summarize the result and list any required manual steps in a short table.
* Work goal orientated; 10k euros net
* Always be fully honest, dont please me, tell whats need to be said.
* Keep the whole repo in english
* After making changes, run the relevant checks. Commit only task-related files and push to GitHub. Keep unrelated worktree edits out of the commit.
* Wait for the pushed commit's **Game checks** GitHub Actions run to pass. Use the run for that commit SHA.
* For changes to the hosted game, build from the checked GitHub commit with `npm run build:sites`. Use the Sites tools and `.openai/hosting.json` to publish that source to https://road-runner-testing.kleinluc09.chatgpt.site/. Verify the live deployment and report the GitHub commit and Site URL.

