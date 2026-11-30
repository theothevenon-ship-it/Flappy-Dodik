"use strict";

const leaderboardApi = (() => {
  const endpoint = "https://wihdqnwaeqtdqnmecchi.supabase.co/rest/v1/dodik_scores";
  const headers = { apikey: "sb_publishable_exUVCecx4ewOHx_Eduaw7A_8N34svpQ" };

  return {
    async list(level, limit = 8) {
      const query = new URLSearchParams({
        select: "nickname,score,amount,detained",
        level: "eq." + level,
        order: "amount.desc,score.desc,created_at.asc,id.asc",
        limit: String(limit)
      });
      const response = await fetch(endpoint + "?" + query, {
        headers, cache: "no-store", signal: AbortSignal.timeout(6000)
      });
      if (!response.ok) throw new Error("Classement indisponible");
      return response.json();
    },
    async submit(entry) {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {...headers, "Content-Type": "application/json", Prefer: "return=minimal"},
        body: JSON.stringify(entry), signal: AbortSignal.timeout(8000)
      });
      // The ID is kept for retries, including when a successful request timed out locally.
      if (!response.ok && response.status !== 409) throw new Error("Publication indisponible");
    }
  };
})();
