import h from "../../../server/api/admin.mjs";
import { loadEnv } from "../../_env.js";
export const onRequest = ({ request, env }) => (loadEnv(env), h(request));
