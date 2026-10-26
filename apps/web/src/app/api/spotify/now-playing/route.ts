import { getSpotifyState } from "~/lib/spotify-status";

export async function GET() {
  return Response.json(await getSpotifyState());
}
