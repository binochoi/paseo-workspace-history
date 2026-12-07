import type { PluginClientContext } from "@getpaseo/plugin/client";
import { Go } from "./client/go";
import { startHistory } from "./client/web";

export default function contribute(client: PluginClientContext) {
  client.addScreen({ id: "go", title: "Opening workspace", Component: Go });
  return startHistory((place) => client.openScreen({ screenId: "go", params: place }));
}
