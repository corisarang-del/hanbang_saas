# Payloads

## Responses API

The script posts to the local Codex OAuth proxy:

```json
{
  "model": "gpt-5.4",
  "input": [
    {
      "role": "developer",
      "content": "Use the image_generation tool..."
    },
    {
      "role": "user",
      "content": "Generate an image: ..."
    }
  ],
  "tools": [
    {
      "type": "image_generation",
      "quality": "medium",
      "size": "1024x1536",
      "output_format": "png",
      "action": "generate"
    }
  ],
  "tool_choice": {
    "type": "image_generation"
  },
  "stream": true
}
```

`OPENAI_IMAGEGEN_MAIN_MODEL` overrides the mainline model. `HANGBANG_IMAGE_MODEL` records the intended image model name for logs and history; the official payload path is the `image_generation` tool.
