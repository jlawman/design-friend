import * as fal from "@fal-ai/serverless-client";
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  console.log('POST request received');
  try {
    const body = await req.json();
    //console.log('Request body:', body);

    const { prompt, image_url, num_images = 1, realism = false } = body;
    console.log('Extracted parameters:', { prompt, image_url, num_images, realism });

    let endpoint, input;

    if (realism) {
      console.log('****Using realism model****');
      endpoint = "fal-ai/flux-realism";
      input = { prompt, num_images };
    } else if (image_url) {
      console.log('Using standard image-to-image endpoint');
      endpoint = "fal-ai/flux/dev/image-to-image";
      input = { image_url, prompt, num_images };
    } else {
      console.log('Using standard text-to-image endpoint');
      endpoint = "fal-ai/flux-pro/v1.1-ultra";
      input = { prompt, num_images };
    }

    console.log('Endpoint:', endpoint);
    console.log('Input:', input);

    console.log('Subscribing to fal.ai service');
    const result = await fal.subscribe(endpoint, {
      input,
      logs: true,
      onQueueUpdate: (update) => {
        console.log('Queue update received:', update);
        if (update.status === "IN_PROGRESS") {
          console.log('Processing in progress');
          update.logs.map((log) => log.message).forEach((message) => {
            console.log('Fal.ai log:', message);
          });
        }
      },
    });

    console.log('Fal.ai service response received');
    console.log('Result:', result);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error generating images:', error);
    if (error instanceof Error) {
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    return NextResponse.json({ error: 'Failed to generate images' }, { status: 500 });
  }
}
