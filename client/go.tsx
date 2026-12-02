import type { PluginScreenProps } from "@getpaseo/plugin/client";
import { useEffect } from "react";
import { View } from "react-native";

// 작업 공간을 여는 기능은 화면 안에서만 쓸 수 있어, 잠깐 거쳐 가는 빈 화면이다.
export function Go({ theme, params, navigation }: PluginScreenProps) {
  const { serverId, workspaceId } = params;
  useEffect(() => {
    if (workspaceId) navigation?.openWorkspace({ serverId, workspaceId });
  }, [serverId, workspaceId]);
  return <View style={{ flex: 1, backgroundColor: theme.colors.surface0 }} />;
}
