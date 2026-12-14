import h from "../../server/api/models.mjs";
import { loadEnv } from "../_env.js";
export const onRequest = ({ request, env }) => (loadEnv(env), h(request));
