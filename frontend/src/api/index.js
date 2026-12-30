import client from "./client";

export const TeamsAPI = {
  list: () => client.get("/teams").then((r) => r.data),
  standings: () => client.get("/teams/standings").then((r) => r.data),
  get: (id) => client.get(`/teams/${id}`).then((r) => r.data),
  create: (team) => client.post("/teams", { team }).then((r) => r.data),
  update: (id, team) => client.patch(`/teams/${id}`, { team }).then((r) => r.data),
  remove: (id) => client.delete(`/teams/${id}`),
};

export const PlayersAPI = {
  list: (teamId) => client.get("/players", { params: teamId ? { team_id: teamId } : {} }).then((r) => r.data),
  create: (player) => client.post("/players", { player }).then((r) => r.data),
  update: (id, player) => client.patch(`/players/${id}`, { player }).then((r) => r.data),
  remove: (id) => client.delete(`/players/${id}`),
};

export const MatchesAPI = {
  list: (params) => client.get("/matches", { params }).then((r) => r.data),
  get: (id) => client.get(`/matches/${id}`).then((r) => r.data),
  create: (match) => client.post("/matches", { match }).then((r) => r.data),
  update: (id, match) => client.patch(`/matches/${id}`, { match }).then((r) => r.data),
  remove: (id) => client.delete(`/matches/${id}`),
  start: (id, payload) => client.post(`/matches/${id}/start`, payload).then((r) => r.data),
  startSecondInnings: (id, payload) => client.post(`/matches/${id}/start_second_innings`, payload).then((r) => r.data),
  ball: (id, payload) => client.post(`/matches/${id}/balls`, payload).then((r) => r.data),
  setNextBatsman: (id, batsmanId) => client.post(`/matches/${id}/set_next_batsman`, { batsman_id: batsmanId }).then((r) => r.data),
  setNextBowler: (id, bowlerId) => client.post(`/matches/${id}/set_next_bowler`, { bowler_id: bowlerId }).then((r) => r.data),
  finish: (id, payload) => client.post(`/matches/${id}/finish`, payload).then((r) => r.data),
  scorecard: (id) => client.get(`/matches/${id}/scorecard`).then((r) => r.data),
};
