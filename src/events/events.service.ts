import { allOutService } from "#/all-out/all-out.service";
import { lanService } from "#/lan/lan.service";
import { monthliesService } from "#/monthlies/monthlies.service";
import { tournamentsService } from "#/tournaments/tournaments.service";
import { EventPreviewDto } from "#/types";

export const eventsService = {
  async getAllEventPreviewsAsync(): Promise<EventPreviewDto[]> {
    const monthlyEvents = await monthliesService.getAllEventPreviewsAsync();
    const lanEvents = await lanService.getAllEventPreviewsAsync();
    const allOutEvents = await allOutService.getAllEventPreviewsAsync();
    const tournamentEvents = await tournamentsService.getAllEventPreviewsAsync();
    return [
      ...getEventPreviewsWithType("monthly", monthlyEvents),
      ...getEventPreviewsWithType("lan", lanEvents),
      ...getEventPreviewsWithType("all-out", allOutEvents),
      ...getEventPreviewsWithType("tournament", tournamentEvents),
    ].sort((a, b) => b.event.start.getTime() - a.event.start.getTime());
  },
};

function getEventPreviewsWithType(
  type: EventPreviewDto["type"],
  events: EventPreviewDto["event"][],
) {
  return events.map((event) => ({
    type,
    event,
  }));
}
