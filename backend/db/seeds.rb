team_names = [
  ["Mumbai Mavericks", "MUM", "A"],
  ["Delhi Dragons", "DEL", "A"],
  ["Chennai Challengers", "CHE", "A"],
  ["Kolkata Knights", "KOL", "A"],
  ["Punjab Panthers", "PUN", "A"],
  ["Rajasthan Royals2", "RAJ", "A"],
  ["Bangalore Blasters", "BLR", "B"],
  ["Hyderabad Hawks", "HYD", "B"],
  ["Gujarat Giants", "GUJ", "B"],
  ["Lucknow Lions", "LKO", "B"],
  ["Pune Pirates", "PUNE", "B"],
  ["Ahmedabad Aces", "AHM", "B"]
]

teams = team_names.map do |name, short, group|
  Team.find_or_create_by!(name: name) do |t|
    t.short_name = short
    t.group_name = group
    t.stage = "group"
  end
end

roles = %w[batsman bowler all_rounder wicket_keeper]

teams.each do |team|
  next if team.players.count >= 11

  11.times do |i|
    Player.find_or_create_by!(team: team, name: "#{team.short_name} Player #{i + 1}") do |p|
      p.role = roles[i % roles.length]
    end
  end
end

puts "Seeded #{Team.count} teams with #{Player.count} players."
