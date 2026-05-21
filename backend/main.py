import os
import replicate
import base64
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_methods=["*"],
    allow_headers=["*"],
)

STYLE_PROMPTS = {
    "professional": "professional LinkedIn headshot portrait, wearing a sharp business suit, neutral grey background, studio lighting, photorealistic, 4k, sharp focus",
    "creative": "creative professional portrait, warm bokeh background, smart casual attire, vibrant editorial lighting, photorealistic, modern",
    "minimal": "minimalist portrait, clean white background, soft natural window light, simple attire, crisp, photorealistic, understated",
}

NEGATIVE_PROMPT = (
    "blurry, distorted face, extra limbs, disfigured, cartoon, anime, "
    "low quality, watermark, text, bad anatomy, ugly, duplicate face, deformed"
)


@app.post("/generate")
async def generate_avatar(
    image: UploadFile = File(...),
    style: str = Form(default="professional"),
):
    if style not in STYLE_PROMPTS:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid style. Choose from: {list(STYLE_PROMPTS.keys())}",
        )

    image_bytes = await image.read()
    mime = image.content_type or "image/jpeg"
    image_b64 = base64.b64encode(image_bytes).decode("utf-8")
    image_uri = f"data:{mime};base64,{image_b64}"

    try:
        output = replicate.run(
            "zsxkib/instant-id",
            input={
                "prompt": STYLE_PROMPTS[style],
                "negative_prompt": NEGATIVE_PROMPT,
                "image": image_uri,
                "num_outputs": 1,
                "num_inference_steps": 30,
                "guidance_scale": 5,
                "ip_adapter_scale": 0.8,
                "controlnet_conditioning_scale": 0.8,
            },
        )
        result_url = str(output[0])
        return {"url": result_url, "style": style}
    except Exception as e:
        print(f"REPLICATE ERROR: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
def health():
    return {"status": "ok"}