import { UserTempusIdStatus } from "#/db-entities/User";
import { convertToSteam64Id } from "#/util";

import { fetchTempusApiAsync } from "./tempus-fetch";

type TempusUser = {
  steam64Id: string;
  tempusId: number;
};

type TempusPlayerInfo = {
  id: number;
  steamid: string;
};

export async function verifyTempusIdAsync(user: TempusUser) {
  const response = await fetchTempusApiAsync(`/players/id/${user.tempusId}/info`);
  console.log(user, response.status);
  if (response.status === 404) {
    return UserTempusIdStatus.FAILED;
  }

  const playerInfo = (await response.json()) as TempusPlayerInfo;
  console.log(playerInfo);
  if (convertToSteam64Id(playerInfo.steamid) === user.steam64Id) {
    return UserTempusIdStatus.VERIFIED;
  }

  return UserTempusIdStatus.FAILED;
}
