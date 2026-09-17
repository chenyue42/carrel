One JSON object per line: `{"q": "<question in plain words>", "expect": ["<id>", ...]}`.
`bin/km-bench` reports at which layer (digest, summary, original) each expected item is found and its rank in the fallback ranking. Add a line whenever recall fails in practice; a drop after a change is a regression.
