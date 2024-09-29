import * as fal from "@fal-ai/serverless-client";
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { prompt, image_url, num_images = 1 } = await req.json();

    let endpoint, input;

    if (image_url) {
      endpoint = "fal-ai/flux/dev/image-to-image";
      input = { image_url, prompt, num_images };
    } else {
      endpoint = "fal-ai/flux/dev";
      input = { prompt, num_images };
    }

    const result = await fal.subscribe(endpoint, {
      input,
      logs: true,
      onQueueUpdate: (update) => {
        if (update.status === "IN_PROGRESS") {
          update.logs.map((log) => log.message).forEach(console.log);
        }
      },
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error generating images:', error);
    return NextResponse.json({ error: 'Failed to generate images' }, { status: 500 });
  }
}
