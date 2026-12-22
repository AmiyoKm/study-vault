import type { JWTVerifyGetKey } from "jose";

export interface IAccessConfig {
  teamDomain: string;
  audience: string;
  getKey: JWTVerifyGetKey;
}
