import h from "../../server/api/chat.mjs";
import { loadEnv } from "../_env.js";
export const onRequest = ({ request, env }) => (loadEnv(env), h(request));
