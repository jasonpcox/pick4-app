import { useState, useEffect, useRef } from "react";

// ─── 2026 NCAA TOURNAMENT TEAMS ──────────────────────────────────────────────
const TEAMS = [
  { id: "duke", name: "Duke", seed: 1, region: "East" },
  { id: "uconn", name: "UConn", seed: 2, region: "East" },
  { id: "michigan-state", name: "Michigan State", seed: 3, region: "East" },
  { id: "kansas", name: "Kansas", seed: 4, region: "East" },
  { id: "st-johns", name: "St. John's", seed: 5, region: "East" },
  { id: "louisville", name: "Louisville", seed: 6, region: "East" },
  { id: "ucla", name: "UCLA", seed: 7, region: "East" },
  { id: "ohio-state", name: "Ohio State", seed: 8, region: "East" },
  { id: "tcu", name: "TCU", seed: 9, region: "East" },
  { id: "ucf", name: "UCF", seed: 10, region: "East" },
  { id: "south-florida", name: "South Florida", seed: 11, region: "East" },
  { id: "northern-iowa", name: "Northern Iowa", seed: 12, region: "East" },
  { id: "cal-baptist", name: "Cal Baptist", seed: 13, region: "East" },
  { id: "north-dakota-state", name: "North Dakota State", seed: 14, region: "East" },
  { id: "furman", name: "Furman", seed: 15, region: "East" },
  { id: "siena", name: "Siena", seed: 16, region: "East" },
  { id: "arizona", name: "Arizona", seed: 1, region: "West" },
  { id: "purdue", name: "Purdue", seed: 2, region: "West" },
  { id: "gonzaga", name: "Gonzaga", seed: 3, region: "West" },
  { id: "arkansas", name: "Arkansas", seed: 4, region: "West" },
  { id: "wisconsin", name: "Wisconsin", seed: 5, region: "West" },
  { id: "byu", name: "BYU", seed: 6, region: "West" },
  { id: "miami-fl", name: "Miami (FL)", seed: 7, region: "West" },
  { id: "villanova", name: "Villanova", seed: 8, region: "West" },
  { id: "utah-state", name: "Utah State", seed: 9, region: "West" },
  { id: "missouri", name: "Missouri", seed: 10, region: "West" },
  { id: "texas-ncstate", name: "Texas / NC State ★", seed: 11, region: "West", playIn: true },
  { id: "high-point", name: "High Point", seed: 12, region: "West" },
  { id: "hawaii", name: "Hawaii", seed: 13, region: "West" },
  { id: "kennesaw-state", name: "Kennesaw State", seed: 14, region: "West" },
  { id: "queens", name: "Queens", seed: 15, region: "West" },
  { id: "liu", name: "LIU", seed: 16, region: "West" },
  { id: "michigan", name: "Michigan", seed: 1, region: "Midwest" },
  { id: "iowa-state", name: "Iowa State", seed: 2, region: "Midwest" },
  { id: "virginia", name: "Virginia", seed: 3, region: "Midwest" },
  { id: "alabama", name: "Alabama", seed: 4, region: "Midwest" },
  { id: "texas-tech", name: "Texas Tech", seed: 5, region: "Midwest" },
  { id: "tennessee", name: "Tennessee", seed: 6, region: "Midwest" },
  { id: "kentucky", name: "Kentucky", seed: 7, region: "Midwest" },
  { id: "georgia", name: "Georgia", seed: 8, region: "Midwest" },
  { id: "saint-louis", name: "Saint Louis", seed: 9, region: "Midwest" },
  { id: "santa-clara", name: "Santa Clara", seed: 10, region: "Midwest" },
  { id: "smu-miami-oh", name: "SMU / Miami (OH) ★", seed: 11, region: "Midwest", playIn: true },
  { id: "akron", name: "Akron", seed: 12, region: "Midwest" },
  { id: "hofstra", name: "Hofstra", seed: 13, region: "Midwest" },
  { id: "wright-state", name: "Wright State", seed: 14, region: "Midwest" },
  { id: "tennessee-state", name: "Tennessee State", seed: 15, region: "Midwest" },
  { id: "umbc-howard", name: "UMBC / Howard ★", seed: 16, region: "Midwest", playIn: true },
  { id: "florida", name: "Florida", seed: 1, region: "South" },
  { id: "houston", name: "Houston", seed: 2, region: "South" },
  { id: "illinois", name: "Illinois", seed: 3, region: "South" },
  { id: "nebraska", name: "Nebraska", seed: 4, region: "South" },
  { id: "vanderbilt", name: "Vanderbilt", seed: 5, region: "South" },
  { id: "north-carolina", name: "North Carolina", seed: 6, region: "South" },
  { id: "saint-marys", name: "Saint Mary's", seed: 7, region: "South" },
  { id: "clemson", name: "Clemson", seed: 8, region: "South" },
  { id: "iowa", name: "Iowa", seed: 9, region: "South" },
  { id: "texas-am", name: "Texas A&M", seed: 10, region: "South" },
  { id: "vcu", name: "VCU", seed: 11, region: "South" },
  { id: "mcneese", name: "McNeese", seed: 12, region: "South" },
  { id: "troy", name: "Troy", seed: 13, region: "South" },
  { id: "penn", name: "Penn", seed: 14, region: "South" },
  { id: "idaho", name: "Idaho", seed: 15, region: "South" },
  { id: "pvamu-lehigh", name: "PV A&M / Lehigh ★", seed: 16, region: "South", playIn: true },
];

const ADMIN_PASSWORD = "RiffRaff26";

// ─── API HELPERS ─────────────────────────────────────────────────────────────
async function apiFetch(path, options = {}) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

function calcScore(picks, teamWins) {
  return picks.reduce((total, teamId) => {
    const team = TEAMS.find((t) => t.id === teamId);
    if (!team) return total;
    return total + team.seed * (teamWins[teamId] || 0);
  }, 0);
}

// ─── SEED BADGE ──────────────────────────────────────────────────────────────
function SeedBadge({ seed, size = "sm" }) {
  const palette = [
    null,
    "#e85d04","#f48c06","#faa307","#ffba08",
    "#80b918","#55a630","#2dc653","#007f5f",
    "#0077b6","#0096c7","#00b4d8","#48cae4",
    "#e040fb","#ce93d8","#ef9a9a","#ff5252",
  ];
  const bg = palette[seed] || "#555";
  const isLg = size === "lg";
  return (
    <span style={{
      display:"inline-flex",alignItems:"center",justifyContent:"center",
      background:bg,color:"white",borderRadius:"4px",
      padding:isLg?"2px 8px":"1px 5px",
      fontSize:isLg?"13px":"11px",
      fontWeight:"700",fontFamily:"'Barlow Condensed', sans-serif",
      minWidth:isLg?"28px":"20px",letterSpacing:"0.5px",flexShrink:0,
    }}>{seed}</span>
  );
}

// ─── TEAM SELECTOR ───────────────────────────────────────────────────────────
function TeamSelector({ index, value, onChange, usedTeams }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const dropRef = useRef(null);
  const labels = ["Pick 1","Pick 2","Pick 3","Pick 4"];
  const selectedTeam = TEAMS.find((t) => t.id === value);

  const filtered = TEAMS.filter(
    (t) =>
      !usedTeams.includes(t.id) &&
      (!query || t.name.toLowerCase().includes(query.toLowerCase()) ||
        t.region.toLowerCase().includes(query.toLowerCase()))
  ).sort((a, b) => a.seed - b.seed || a.name.localeCompare(b.name));

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropRef.current && !dropRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={dropRef} style={{ position:"relative", marginBottom:"10px" }}>
      <div style={{ fontSize:"10px",color:"#7a6040",letterSpacing:"2px",marginBottom:"4px",fontFamily:"'Barlow Condensed', sans-serif",textTransform:"uppercase" }}>
        {labels[index]}
      </div>
      <div
        onClick={() => setOpen((o) => !o)}
        style={{
          background:"#110e08",border:`1px solid ${value?"#f5820d":"#3a2a10"}`,
          borderRadius:"8px",padding:"11px 14px",cursor:"pointer",
          display:"flex",justifyContent:"space-between",alignItems:"center",
          fontFamily:"'Lato', sans-serif",transition:"border-color 0.2s",userSelect:"none",
        }}
      >
        {selectedTeam ? (
          <span style={{ display:"flex",alignItems:"center",gap:"8px" }}>
            <SeedBadge seed={selectedTeam.seed} />
            <span style={{ color:"white",fontSize:"14px" }}>{selectedTeam.name}</span>
            <span style={{ color:"#5a4020",fontSize:"12px" }}>{selectedTeam.region}</span>
          </span>
        ) : (
          <span style={{ color:"#4a3820",fontSize:"14px" }}>Select a team…</span>
        )}
        <span style={{ color:"#5a4020",fontSize:"12px",marginLeft:"8px" }}>{open?"▴":"▾"}</span>
      </div>
      {open && (
        <div style={{
          position:"absolute",zIndex:200,top:"calc(100% + 4px)",left:0,right:0,
          background:"#1a1208",border:"1px solid #3a2a10",borderRadius:"8px",
          maxHeight:"280px",overflowY:"auto",boxShadow:"0 12px 32px rgba(0,0,0,0.7)",
        }}>
          <div style={{ padding:"8px 8px 4px" }}>
            <input
              autoFocus value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by team or region…"
              style={{
                width:"100%",background:"#0d0a07",border:"1px solid #3a2a10",
                borderRadius:"6px",padding:"8px 12px",color:"white",
                fontFamily:"'Lato', sans-serif",fontSize:"13px",
                outline:"none",boxSizing:"border-box",
              }}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          {filtered.map((team) => (
            <div
              key={team.id}
              onClick={() => { onChange(team.id); setOpen(false); setQuery(""); }}
              style={{
                padding:"9px 14px",cursor:"pointer",display:"flex",
                alignItems:"center",gap:"8px",borderTop:"1px solid #1e1610",
                fontFamily:"'Lato', sans-serif",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background="#251a0a")}
              onMouseLeave={(e) => (e.currentTarget.style.background="transparent")}
            >
              <SeedBadge seed={team.seed} />
              <span style={{ flex:1,fontSize:"14px",color:"white" }}>{team.name}</span>
              {team.playIn && <span style={{ fontSize:"10px",color:"#f5820d",background:"#2a1800",borderRadius:"4px",padding:"1px 5px" }}>First Four</span>}
              <span style={{ fontSize:"11px",color:"#5a4020" }}>{team.region}</span>
            </div>
          ))}
          {filtered.length === 0 && (
            <div style={{ padding:"20px",textAlign:"center",color:"#4a3820",fontFamily:"'Lato', sans-serif",fontSize:"13px" }}>
              No teams found
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── LEADERBOARD CARD ────────────────────────────────────────────────────────
function LeaderboardCard({ entry, rank, teamWins }) {
  const score = calcScore(entry.picks, teamWins);
  const rankMedal = rank===1?"🥇":rank===2?"🥈":rank===3?"🥉":null;
  const borderColor = rank===1?"#f5d020":rank===2?"#c0c0c0":rank===3?"#cd7f32":"#2a1e10";
  return (
    <div style={{
      background:"linear-gradient(135deg,#1a1208 0%,#140e06 100%)",
      border:`1px solid ${borderColor}`,borderRadius:"10px",
      padding:"16px 18px",marginBottom:"10px",
      display:"flex",alignItems:"center",gap:"14px",
      boxShadow:rank<=3?`0 0 12px ${borderColor}22`:"none",
    }}>
      <div style={{
        fontSize:rank<=3?"26px":"15px",fontWeight:"700",
        color:rank<=3?borderColor:"#4a3820",
        minWidth:"36px",textAlign:"center",
        fontFamily:"'Barlow Condensed', sans-serif",letterSpacing:"0.5px",
      }}>
        {rankMedal||`#${rank}`}
      </div>
      <div style={{ flex:1,minWidth:0 }}>
        <div style={{ fontWeight:"700",fontSize:"16px",fontFamily:"'Barlow Condensed', sans-serif",letterSpacing:"0.5px",marginBottom:"8px",color:"white" }}>
          {entry.name}
        </div>
        <div style={{ display:"flex",flexWrap:"wrap",gap:"5px" }}>
          {entry.picks.map((teamId) => {
            const team = TEAMS.find((t) => t.id === teamId);
            if (!team) return null;
            const wins = teamWins[teamId]||0;
            const pts = team.seed*wins;
            return (
              <span key={teamId} style={{
                background:wins>0?"#1e1000":"#0d0a07",
                border:`1px solid ${wins>0?"#f5820d44":"#2a1e10"}`,
                borderRadius:"6px",padding:"3px 8px",
                display:"inline-flex",alignItems:"center",gap:"5px",
                fontFamily:"'Lato', sans-serif",fontSize:"12px",
              }}>
                <SeedBadge seed={team.seed} />
                <span style={{ color:wins>0?"#ddd":"#7a6040" }}>{team.name}</span>
                {wins>0&&<span style={{ color:"#f5820d",fontWeight:"700",fontSize:"11px" }}>+{pts}</span>}
                {wins===0&&<span style={{ color:"#3a2a10",fontSize:"11px" }}>0W</span>}
              </span>
            );
          })}
        </div>
      </div>
      <div style={{ textAlign:"right",flexShrink:0 }}>
        <div style={{
          fontSize:"32px",fontWeight:"700",lineHeight:1,
          fontFamily:"'Barlow Condensed', sans-serif",
          color:score>0?"#f5820d":"#3a2a10",
        }}>{score}</div>
        <div style={{ fontSize:"9px",color:"#5a4020",letterSpacing:"2px",marginTop:"2px" }}>PTS</div>
      </div>
    </div>
  );
}

// ─── ADMIN PANEL ─────────────────────────────────────────────────────────────
function AdminPanel({ entries, teamWins, onUpdateWins, onDeleteEntry }) {
  const [subTab, setSubTab] = useState("teams");
  const [regionFilter, setRegionFilter] = useState("All");
  const [confirmDelete, setConfirmDelete] = useState(null);

  const regions = ["All","East","West","Midwest","South"];
  const filteredTeams = TEAMS
    .filter((t) => regionFilter==="All"||t.region===regionFilter)
    .sort((a, b) => a.seed-b.seed||a.name.localeCompare(b.name));

  const sortedEntries = [...entries]
    .map((e) => ({ ...e, score:calcScore(e.picks, teamWins) }))
    .sort((a,b) => b.score-a.score);

  return (
    <div>
      <div style={{ display:"flex",gap:"10px",marginBottom:"20px" }}>
        {[
          { key:"teams", label:"🏀 Team Wins" },
          { key:"entries", label:`📋 Entries (${entries.length})` },
        ].map(({ key, label }) => (
          <button key={key} onClick={() => setSubTab(key)} style={{
            background:subTab===key?"#f5820d":"transparent",
            color:subTab===key?"#0d0a07":"#f5820d",
            border:"2px solid #f5820d",borderRadius:"8px",
            padding:"8px 18px",cursor:"pointer",
            fontFamily:"'Barlow Condensed', sans-serif",
            fontWeight:"700",fontSize:"14px",letterSpacing:"1px",
          }}>{label}</button>
        ))}
      </div>

      {subTab==="teams"&&(
        <div>
          <div style={{ display:"flex",gap:"6px",marginBottom:"14px",flexWrap:"wrap" }}>
            {regions.map((r) => (
              <button key={r} onClick={() => setRegionFilter(r)} style={{
                background:regionFilter===r?"#f5820d":"#1a1208",
                color:regionFilter===r?"#0d0a07":"#aaa",
                border:"1px solid #3a2a10",borderRadius:"6px",
                padding:"5px 12px",cursor:"pointer",fontSize:"12px",
                fontFamily:"'Barlow Condensed', sans-serif",fontWeight:"600",letterSpacing:"0.5px",
              }}>{r}</button>
            ))}
          </div>
          <div style={{ display:"grid",gap:"6px" }}>
            {filteredTeams.map((team) => {
              const wins = teamWins[team.id]||0;
              return (
                <div key={team.id} style={{
                  background:wins>0?"#1a1208":"#110e08",
                  border:`1px solid ${wins>0?"#3a2a10":"#1e1610"}`,
                  borderRadius:"8px",padding:"10px 14px",
                  display:"flex",alignItems:"center",gap:"10px",
                }}>
                  <SeedBadge seed={team.seed} />
                  <span style={{ flex:1,fontFamily:"'Lato', sans-serif",fontSize:"14px",color:wins>0?"white":"#7a6040" }}>
                    {team.name}{team.playIn&&<span style={{ fontSize:"10px",color:"#f5820d",marginLeft:"5px" }}>★</span>}
                  </span>
                  <span style={{ fontSize:"11px",color:"#4a3820",fontFamily:"'Lato', sans-serif" }}>{team.region}</span>
                  <div style={{ display:"flex",alignItems:"center",gap:"6px" }}>
                    <button
                      onClick={() => onUpdateWins(team.id,-1)}
                      disabled={wins===0}
                      style={{
                        background:"#2a1a08",border:"1px solid #3a2a10",
                        color:wins===0?"#3a2a10":"#aaa",
                        borderRadius:"4px",width:"26px",height:"26px",
                        cursor:wins===0?"not-allowed":"pointer",
                        fontSize:"16px",lineHeight:1,display:"flex",alignItems:"center",justifyContent:"center",
                      }}
                    >−</button>
                    <span style={{
                      fontFamily:"'Barlow Condensed', sans-serif",fontWeight:"700",
                      fontSize:"18px",minWidth:"22px",textAlign:"center",
                      color:wins>0?"#f5820d":"#3a2a10",
                    }}>{wins}</span>
                    <button
                      onClick={() => onUpdateWins(team.id,1)}
                      disabled={wins>=6}
                      style={{
                        background:wins>=6?"#2a1a08":"#f5820d",
                        border:"none",color:wins>=6?"#3a2a10":"#0d0a07",
                        borderRadius:"4px",width:"26px",height:"26px",
                        cursor:wins>=6?"not-allowed":"pointer",
                        fontSize:"16px",fontWeight:"700",lineHeight:1,
                        display:"flex",alignItems:"center",justifyContent:"center",
                      }}
                    >+</button>
                  </div>
                  <span style={{
                    fontSize:"12px",color:wins>0?"#f5820d":"#3a2a10",
                    fontFamily:"'Barlow Condensed', sans-serif",
                    minWidth:"48px",textAlign:"right",fontWeight:"700",
                  }}>
                    {wins>0?`${wins*team.seed} pts`:"—"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab==="entries"&&(
        <div>
          {sortedEntries.length===0?(
            <div style={{ textAlign:"center",padding:"60px",color:"#4a3820",fontFamily:"'Lato', sans-serif" }}>
              No entries yet.
            </div>
          ):(
            sortedEntries.map((entry,idx) => (
              <div key={entry.id} style={{
                background:"#1a1208",border:"1px solid #2a1e10",
                borderRadius:"8px",padding:"12px 16px",marginBottom:"8px",
                display:"flex",alignItems:"flex-start",gap:"12px",
              }}>
                <span style={{ color:"#f5820d",fontWeight:"700",minWidth:"28px",fontFamily:"'Barlow Condensed', sans-serif",fontSize:"16px" }}>
                  #{idx+1}
                </span>
                <div style={{ flex:1,minWidth:0 }}>
                  <div style={{ fontWeight:"700",fontSize:"15px",marginBottom:"5px",fontFamily:"'Barlow Condensed', sans-serif",letterSpacing:"0.5px" }}>
                    {entry.name}
                  </div>
                  <div style={{ fontFamily:"'Lato', sans-serif",fontSize:"12px",color:"#7a6040",display:"flex",flexWrap:"wrap",gap:"6px" }}>
                    {entry.picks.map((id) => {
                      const t = TEAMS.find((t) => t.id===id);
                      return t?(
                        <span key={id} style={{ display:"inline-flex",alignItems:"center",gap:"4px" }}>
                          <SeedBadge seed={t.seed}/> {t.name}
                        </span>
                      ):null;
                    })}
                  </div>
                  <div style={{ fontSize:"11px",color:"#3a2a10",marginTop:"4px",fontFamily:"'Lato', sans-serif" }}>
                    {new Date(entry.timestamp).toLocaleString()}
                  </div>
                </div>
                <div style={{ flexShrink:0,textAlign:"right" }}>
                  <div style={{ fontSize:"22px",fontWeight:"700",color:entry.score>0?"#f5820d":"#3a2a10",fontFamily:"'Barlow Condensed', sans-serif" }}>
                    {entry.score}
                  </div>
                </div>
                {confirmDelete===entry.id?(
                  <div style={{ display:"flex",gap:"6px",flexShrink:0 }}>
                    <button onClick={() => { onDeleteEntry(entry.id); setConfirmDelete(null); }}
                      style={{ background:"#8b1a1a",border:"none",color:"white",borderRadius:"4px",padding:"4px 10px",cursor:"pointer",fontSize:"12px",fontFamily:"'Barlow Condensed', sans-serif" }}>
                      Confirm
                    </button>
                    <button onClick={() => setConfirmDelete(null)}
                      style={{ background:"#2a1e10",border:"none",color:"#aaa",borderRadius:"4px",padding:"4px 10px",cursor:"pointer",fontSize:"12px" }}>
                      Cancel
                    </button>
                  </div>
                ):(
                  <button onClick={() => setConfirmDelete(entry.id)}
                    style={{ background:"transparent",border:"1px solid #3a2010",color:"#7a4040",borderRadius:"4px",padding:"4px 8px",cursor:"pointer",fontSize:"13px",flexShrink:0 }}>
                    ×
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function Pick4App() {
  const [view, setView] = useState("enter");
  const [entries, setEntries] = useState([]);
  const [teamWins, setTeamWins] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState("");

  // Entry form
  const [entrantName, setEntrantName] = useState("");
  const [picks, setPicks] = useState(["","","",""]);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Admin
  const [adminAuth, setAdminAuth] = useState(false);
  const [adminPass, setAdminPass] = useState("");
  const [adminError, setAdminError] = useState("");

  // ── LOAD DATA ON MOUNT ──
  useEffect(() => {
    async function loadData() {
      try {
        const [entriesData, winsData] = await Promise.all([
          apiFetch("/api/entries"),
          apiFetch("/api/wins"),
        ]);
        setEntries(entriesData);
        setTeamWins(winsData);
      } catch (e) {
        setApiError("Could not connect to server. Please refresh.");
      }
      setLoading(false);
    }
    loadData();
  }, []);

  // ── SUBMIT ENTRY ──
  async function handleSubmit() {
    setSubmitError("");
    if (!entrantName.trim()) { setSubmitError("Please enter your name."); return; }
    const filled = picks.filter(Boolean);
    if (filled.length !== 4) { setSubmitError("Please select all 4 teams."); return; }
    if (new Set(filled).size !== 4) { setSubmitError("Please pick 4 different teams."); return; }
    const entry = {
      id: Date.now().toString(),
      name: entrantName.trim(),
      picks: filled,
      timestamp: new Date().toISOString(),
    };
    setSaving(true);
    try {
      await apiFetch("/api/entries", { method:"POST", body:JSON.stringify(entry) });
      setEntries((prev) => [...prev, entry]);
      setSubmitted(true);
    } catch {
      setSubmitError("Failed to save. Please try again.");
    }
    setSaving(false);
  }

  // ── UPDATE WINS (admin) ──
  async function updateWins(teamId, delta) {
    const cur = teamWins[teamId]||0;
    const next = Math.max(0, Math.min(6, cur+delta));
    try {
      await apiFetch(`/api/wins/${teamId}`, { method:"PUT", body:JSON.stringify({ wins:next }) });
      setTeamWins((prev) => ({ ...prev, [teamId]:next }));
    } catch {
      alert("Failed to update wins. Please try again.");
    }
  }

  // ── DELETE ENTRY (admin) ──
  async function deleteEntry(id) {
    try {
      await apiFetch(`/api/entries/${id}`, { method:"DELETE" });
      setEntries((prev) => prev.filter((e) => e.id!==id));
    } catch {
      alert("Failed to delete entry. Please try again.");
    }
  }

  const leaderboard = [...entries]
    .map((e) => ({ ...e, score:calcScore(e.picks, teamWins) }))
    .sort((a,b) => b.score-a.score);

  if (loading) {
    return (
      <div style={{ background:"#0d0a07",minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center" }}>
        <div style={{ color:"#f5820d",fontFamily:"'Barlow Condensed', sans-serif",fontSize:"20px",letterSpacing:"2px" }}>
          LOADING…
        </div>
      </div>
    );
  }

  return (
    <div style={{ background:"#0d0a07",minHeight:"100vh",color:"white" }}>
      <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;900&family=Lato:wght@300;400;700&display=swap" rel="stylesheet" />

      {/* HEADER */}
      <header style={{
        background:"linear-gradient(180deg,#1a0d03 0%,#0d0a07 100%)",
        borderBottom:"3px solid #f5820d",
        padding:"20px 20px 16px",textAlign:"center",
        position:"relative",overflow:"hidden",
      }}>
        <div style={{ position:"absolute",inset:0,opacity:0.04,backgroundImage:"repeating-linear-gradient(90deg,#f5820d 0,#f5820d 1px,transparent 0,transparent 50%)",backgroundSize:"80px 100%" }}/>
        <div style={{ position:"relative",zIndex:1 }}>
          <div style={{ fontSize:"11px",letterSpacing:"4px",color:"#f5820d",fontFamily:"'Barlow Condensed', sans-serif",fontWeight:"600",textTransform:"uppercase",marginBottom:"6px" }}>
            🍺 Riff Raff Brewing Co. · Pagosa Springs
          </div>
          <h1 style={{
            margin:0,fontFamily:"'Barlow Condensed', sans-serif",
            fontSize:"clamp(30px,6vw,52px)",fontWeight:"900",
            letterSpacing:"3px",textTransform:"uppercase",
            color:"white",lineHeight:1,
          }}>
            🏀 Pick 4 — March Madness 2026
          </h1>
          <p style={{ margin:"8px 0 0",fontFamily:"'Lato', sans-serif",fontSize:"13px",color:"#7a6040",letterSpacing:"1px" }}>
            Pick 4 teams · Score = Seed × Tournament Wins · Highest total wins
          </p>
          {saving&&(
            <div style={{ position:"absolute",top:"8px",right:"12px",fontSize:"11px",color:"#f5820d",fontFamily:"'Barlow Condensed', sans-serif",letterSpacing:"1px" }}>
              SAVING…
            </div>
          )}
        </div>
      </header>

      {apiError&&(
        <div style={{ background:"#1a0808",borderBottom:"1px solid #5a1a1a",padding:"10px",textAlign:"center",color:"#ff6b6b",fontFamily:"'Lato', sans-serif",fontSize:"13px" }}>
          ⚠ {apiError}
        </div>
      )}

      {/* NAV */}
      <nav style={{ display:"flex",background:"#110e08",borderBottom:"1px solid #2a1e10" }}>
        {[
          { key:"enter", label:"🏀 Enter Picks" },
          { key:"leaderboard", label:`🏆 Leaderboard${entries.length>0?` (${entries.length})`:""}`},
          { key:"admin", label:"🔐 Admin" },
        ].map(({ key,label }) => (
          <button key={key} onClick={() => setView(key)} style={{
            flex:1,padding:"12px 6px",border:"none",cursor:"pointer",
            background:view===key?"#f5820d":"transparent",
            color:view===key?"#0d0a07":"#7a6040",
            fontFamily:"'Barlow Condensed', sans-serif",
            fontSize:"13px",fontWeight:"700",letterSpacing:"1.5px",
            textTransform:"uppercase",transition:"all 0.15s",
          }}>{label}</button>
        ))}
      </nav>

      <main style={{ maxWidth:"720px",margin:"0 auto",padding:"24px 14px 60px" }}>

        {/* ── ENTER PICKS ── */}
        {view==="enter"&&(
          submitted?(
            <div style={{ textAlign:"center",padding:"60px 20px" }}>
              <div style={{ fontSize:"64px",marginBottom:"12px" }}>🎉</div>
              <h2 style={{ fontFamily:"'Barlow Condensed', sans-serif",fontSize:"32px",color:"#f5820d",textTransform:"uppercase",letterSpacing:"2px",margin:"0 0 8px" }}>
                You're in!
              </h2>
              <p style={{ fontFamily:"'Lato', sans-serif",color:"#7a6040",marginBottom:"24px" }}>
                Check the leaderboard to track your picks as games are played.
              </p>
              <div style={{ display:"flex",gap:"10px",justifyContent:"center",flexWrap:"wrap" }}>
                <button onClick={() => { setSubmitted(false); setEntrantName(""); setPicks(["","","",""]); }} style={styles.btn}>
                  + Submit Another
                </button>
                <button onClick={() => setView("leaderboard")} style={styles.btnOutline}>
                  View Leaderboard →
                </button>
              </div>
            </div>
          ):(
            <div>
              <div style={{
                background:"#1a1208",border:"1px solid #2a1e10",
                borderLeft:"4px solid #f5820d",borderRadius:"8px",
                padding:"16px 18px",marginBottom:"20px",
              }}>
                <div style={{ fontFamily:"'Barlow Condensed', sans-serif",fontWeight:"700",fontSize:"14px",color:"#f5820d",letterSpacing:"2px",textTransform:"uppercase",marginBottom:"6px" }}>
                  How It Works
                </div>
                <p style={{ fontFamily:"'Lato', sans-serif",color:"#aaa",lineHeight:"1.6",margin:0,fontSize:"14px" }}>
                  Pick <strong style={{ color:"white" }}>4 teams</strong>. Each team earns you{" "}
                  <strong style={{ color:"#f5820d" }}>seed × tournament wins</strong> in points.
                  A 10-seed that wins 3 games = <strong style={{ color:"#f5820d" }}>30 pts</strong>.{" "}
                  High seeds + deep runs = big points. Want upsets? Pick 'em! 🍺
                </p>
              </div>

              <div style={{ background:"#1a1208",border:"1px solid #2a1e10",borderRadius:"10px",padding:"22px" }}>
                <div style={styles.label}>Your Name</div>
                <input
                  value={entrantName}
                  onChange={(e) => setEntrantName(e.target.value)}
                  placeholder="Full name or nickname"
                  style={styles.input}
                />
                <div style={{ ...styles.label,marginTop:"20px" }}>Your 4 Teams</div>
                {[0,1,2,3].map((i) => (
                  <TeamSelector
                    key={i} index={i} value={picks[i]}
                    onChange={(val) => { const p=[...picks]; p[i]=val; setPicks(p); }}
                    usedTeams={picks.filter((p,idx) => idx!==i&&p)}
                  />
                ))}
                <div style={{ marginTop:"4px",padding:"8px 10px",background:"#110e08",borderRadius:"6px",fontSize:"11px",color:"#5a4020",fontFamily:"'Lato', sans-serif" }}>
                  ★ = First Four play-in teams. Wins count starting from Round of 64.
                </div>
                {submitError&&(
                  <div style={{ color:"#ff6b6b",fontFamily:"'Lato', sans-serif",fontSize:"13px",marginTop:"12px",padding:"8px 12px",background:"#1a0808",borderRadius:"6px",border:"1px solid #5a1a1a" }}>
                    ⚠ {submitError}
                  </div>
                )}
                <button onClick={handleSubmit} disabled={saving} style={{ ...styles.btn,width:"100%",marginTop:"18px",fontSize:"16px",padding:"15px",letterSpacing:"2px",opacity:saving?0.6:1 }}>
                  {saving?"SAVING…":"🏀 SUBMIT MY PICKS"}
                </button>
              </div>
            </div>
          )
        )}

        {/* ── LEADERBOARD ── */}
        {view==="leaderboard"&&(
          <div>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:"18px" }}>
              <h2 style={{ fontFamily:"'Barlow Condensed', sans-serif",fontSize:"22px",color:"#f5820d",textTransform:"uppercase",letterSpacing:"2px",margin:0 }}>
                🏆 Standings
              </h2>
              <span style={{ fontFamily:"'Lato', sans-serif",fontSize:"12px",color:"#5a4020" }}>
                {entries.length} {entries.length===1?"entry":"entries"} · live scoring
              </span>
            </div>
            {leaderboard.length===0?(
              <div style={{ textAlign:"center",padding:"80px 20px",color:"#3a2a10",fontFamily:"'Lato', sans-serif" }}>
                <div style={{ fontSize:"48px",marginBottom:"12px" }}>🏀</div>
                No entries yet. Be the first to pick!
              </div>
            ):(
              leaderboard.map((entry,idx) => (
                <LeaderboardCard key={entry.id} entry={entry} rank={idx+1} teamWins={teamWins}/>
              ))
            )}
          </div>
        )}

        {/* ── ADMIN ── */}
        {view==="admin"&&(
          adminAuth?(
            <AdminPanel
              entries={entries}
              teamWins={teamWins}
              onUpdateWins={updateWins}
              onDeleteEntry={deleteEntry}
            />
          ):(
            <div style={{ maxWidth:"340px",margin:"60px auto" }}>
              <div style={{ background:"#1a1208",border:"1px solid #2a1e10",borderRadius:"12px",padding:"32px",textAlign:"center" }}>
                <div style={{ fontSize:"40px",marginBottom:"12px" }}>🔐</div>
                <h2 style={{ fontFamily:"'Barlow Condensed', sans-serif",fontSize:"22px",textTransform:"uppercase",letterSpacing:"2px",margin:"0 0 20px",color:"#f5820d" }}>
                  Admin Access
                </h2>
                <input
                  type="password" value={adminPass}
                  onChange={(e) => setAdminPass(e.target.value)}
                  onKeyDown={(e) => e.key==="Enter"&&(adminPass===ADMIN_PASSWORD?(setAdminAuth(true),setAdminError("")):setAdminError("Incorrect password."))}
                  placeholder="Password"
                  style={{ ...styles.input,textAlign:"center",letterSpacing:"4px" }}
                />
                {adminError&&<div style={{ color:"#ff6b6b",fontSize:"13px",marginTop:"8px",fontFamily:"'Lato', sans-serif" }}>{adminError}</div>}
                <button
                  onClick={() => adminPass===ADMIN_PASSWORD?(setAdminAuth(true),setAdminError("")):setAdminError("Incorrect password.")}
                  style={{ ...styles.btn,width:"100%",marginTop:"14px" }}
                >
                  Enter
                </button>
              </div>
            </div>
          )
        )}
      </main>
    </div>
  );
}

const styles = {
  btn: {
    background:"#f5820d",color:"#0d0a07",border:"none",
    borderRadius:"8px",padding:"11px 22px",cursor:"pointer",
    fontFamily:"'Barlow Condensed', sans-serif",
    fontWeight:"700",fontSize:"14px",letterSpacing:"1.5px",textTransform:"uppercase",
  },
  btnOutline: {
    background:"transparent",color:"#f5820d",border:"2px solid #f5820d",
    borderRadius:"8px",padding:"10px 22px",cursor:"pointer",
    fontFamily:"'Barlow Condensed', sans-serif",
    fontWeight:"700",fontSize:"14px",letterSpacing:"1.5px",textTransform:"uppercase",
  },
  input: {
    width:"100%",background:"#0d0a07",border:"1px solid #2a1e10",
    borderRadius:"8px",padding:"12px 14px",color:"white",
    fontFamily:"'Lato', sans-serif",fontSize:"15px",
    boxSizing:"border-box",outline:"none",
  },
  label: {
    display:"block",fontSize:"10px",letterSpacing:"2px",
    color:"#7a6040",textTransform:"uppercase",
    marginBottom:"8px",fontFamily:"'Barlow Condensed', sans-serif",fontWeight:"600",
  },
};
