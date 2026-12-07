import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  parts: { type: "text"; text: string }[];
};

/** The signed-in user's saved AI Assistant conversation, oldest first. */
export const chatHistoryOptions = queryOptions({
  queryKey: ["chat-history"],
  queryFn: async (): Promise<ChatMessage[]> => {
    const { data, error } = await supabase
      .from("chat_messages")
      .select("id, role, content")
      .order("created_at", { ascending: true })
      .limit(500);
    if (error) throw new Error("Could not load your conversation.");
    return data.map((row) => ({
      id: row.id,
      role: row.role === "assistant" ? "assistant" : "user",
      parts: [{ type: "text", text: row.content }],
    }));
  },
  staleTime: 0,
});
