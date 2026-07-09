import { useState, useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Wallet,
  Rocket,
  ShieldCheck,
  Zap,
  ArrowRight,
  Loader2,
  Plus,
  Users,
  Coins,
  Layers,
  Github,
  Twitter,
  X,
} from "lucide-react";
import type { Campaign } from "@/lib/chainfund-types";
import campaignAi from "@/assets/campaign-ai.jpg";
import campaignGaming from "@/assets/campaign-gaming.jpg";
import campaignSolar from "@/assets/campaign-solar.jpg";

export const Route = createFileRoute("/")({
  component: ChainFundPage,
});

const CATEGORIES = [
  "AI & Tech",
  "Web3 Gaming",
  "Hardware & IoT",
  "DeFi",
  "Creator Economy",
  "Climate",
];

const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: "c-1",
    title: "Prism — Open-Source AI Dev Console",
    category: "AI & Tech",
    shortDescription:
      "A local-first IDE for building autonomous agents with pluggable models. Fully open, no vendor lock-in, community-governed.",
    story:
      "Prism gives independent developers the tools to build, evaluate, and deploy autonomous agents without depending on a single AI vendor. Funds unlock across three milestones: local runtime, plugin marketplace, and on-chain evaluation ledger.",
    creator: { name: "Nova Labs", address: "0x9c4a…3b21" },
    coverImage: campaignAi,
    goalEth: 420,
    raisedEth: 287.6,
    daysRemaining: 18,
    backers: 1284,
  },
  {
    id: "c-2",
    title: "Arcadia — Decentralized Gaming Arena",
    category: "Web3 Gaming",
    shortDescription:
      "A tournament layer where prize pools are held in escrow and payouts are settled automatically by verifiable match results.",
    story:
      "Arcadia removes the middleman from competitive gaming. Prize pools are locked on-chain and released the instant a match result is signed by the referee oracle. Milestone funds cover the match engine, referee network, and mainnet launch.",
    creator: { name: "Arcadia Guild", address: "0x4e21…f19c" },
    coverImage: campaignGaming,
    goalEth: 680,
    raisedEth: 512.3,
    daysRemaining: 24,
    backers: 3402,
  },
  {
    id: "c-3",
    title: "SunMesh — Solar IoT Network",
    category: "Hardware & IoT",
    shortDescription:
      "Off-grid solar sensors that pay for themselves by selling verified environmental data to research DAOs.",
    story:
      "SunMesh nodes generate their own power and stream verified environmental telemetry to buyers. Backers receive the first production run at cost. Funds unlock as we complete PCB certification, field pilots, and mass production.",
    creator: { name: "Helios Collective", address: "0x71bd…c802" },
    coverImage: campaignSolar,
    goalEth: 310,
    raisedEth: 96.4,
    daysRemaining: 32,
    backers: 612,
  },
];

const WALLETS = [
  { id: "metamask", name: "MetaMask", desc: "Most popular browser wallet", color: "from-orange-400 to-amber-500" },
  { id: "walletconnect", name: "WalletConnect", desc: "Scan with any mobile wallet", color: "from-sky-400 to-indigo-500" },
  { id: "coinbase", name: "Coinbase Wallet", desc: "Self-custody by Coinbase", color: "from-indigo-400 to-blue-600" },
];

function shortAddress(a: string) {
  return a;
}

function ChainFundPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>(INITIAL_CAMPAIGNS);
  const [walletOpen, setWalletOpen] = useState(false);
  const [connected, setConnected] = useState<{ address: string; balance: string } | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const selected = useMemo(
    () => campaigns.find((c) => c.id === selectedId) ?? null,
    [campaigns, selectedId],
  );

  const totals = useMemo(() => {
    const funded = campaigns.reduce((a, c) => a + c.raisedEth, 0) + 11650;
    const backers = campaigns.reduce((a, c) => a + c.backers, 0) + 3600;
    return {
      funded: funded.toLocaleString(undefined, { maximumFractionDigits: 0 }),
      active: campaigns.length + 39,
      backers: (backers / 1000).toFixed(1) + "K",
    };
  }, [campaigns]);

  const handleConnect = (walletId: string) => {
    const wallet = WALLETS.find((w) => w.id === walletId);
    toast.loading(`Connecting to ${wallet?.name}…`, { id: "wallet" });
    setTimeout(() => {
      setConnected({ address: "0x7a3f…4e2b", balance: "4.52" });
      setWalletOpen(false);
      toast.success(`${wallet?.name} connected`, { id: "wallet" });
    }, 900);
  };

  const handleContribute = (campaignId: string, amount: number) => {
    if (!connected) {
      toast.error("Connect a wallet first");
      return;
    }
    if (!amount || amount <= 0) {
      toast.error("Enter a valid ETH amount");
      return;
    }
    toast.loading("Transaction Pending…", { id: "tx" });
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        setCampaigns((prev) =>
          prev.map((c) =>
            c.id === campaignId
              ? { ...c, raisedEth: c.raisedEth + amount, backers: c.backers + 1 }
              : c,
          ),
        );
        toast.success("Contribution Confirmed!", {
          id: "tx",
          description: `You backed with ${amount} ETH`,
        });
        resolve();
      }, 1600);
    });
  };

  const handleCreateCampaign = (c: Campaign) => {
    setCampaigns((prev) => [c, ...prev]);
    setCreateOpen(false);
    toast.success("Campaign published", {
      description: "Your smart contract has been deployed.",
    });
  };

  const scrollToCampaigns = () => {
    document.getElementById("campaigns")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <NavBar
        connected={connected}
        onConnectClick={() => setWalletOpen(true)}
        onDisconnect={() => {
          setConnected(null);
          toast("Wallet disconnected");
        }}
      />

      <Hero
        onExplore={scrollToCampaigns}
        onLaunch={() => setCreateOpen(true)}
      />

      <StatsRibbon {...totals} />

      <CampaignsGrid
        campaigns={campaigns}
        onSelect={(id) => setSelectedId(id)}
        onLaunch={() => setCreateOpen(true)}
      />

      <Footer />

      <WalletModal
        open={walletOpen}
        onOpenChange={setWalletOpen}
        onSelect={handleConnect}
      />

      <CampaignDetailModal
        campaign={selected}
        onOpenChange={(o) => !o && setSelectedId(null)}
        onContribute={handleContribute}
        connected={!!connected}
        onConnect={() => {
          setSelectedId(null);
          setWalletOpen(true);
        }}
      />

      <CreateCampaignModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreate={handleCreateCampaign}
      />
    </div>
  );
}

/* ---------- Navigation ---------- */

function NavBar({
  connected,
  onConnectClick,
  onDisconnect,
}: {
  connected: { address: string; balance: string } | null;
  onConnectClick: () => void;
  onDisconnect: () => void;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary animate-pulse-dot" />
          <span className="truncate font-display text-xl font-bold tracking-tight">
            ChainFund
          </span>
          <nav className="ml-8 hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#campaigns" className="hover:text-foreground transition-colors">Explore</a>
            <a href="#stats" className="hover:text-foreground transition-colors">Stats</a>
            <a href="#" className="hover:text-foreground transition-colors">Docs</a>
          </nav>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {connected ? (
            <button
              onClick={onDisconnect}
              className="group flex items-center gap-3 rounded-full border border-border bg-card/70 px-3 py-1.5 text-sm transition-all hover:border-primary/50"
            >
              <span className="hidden sm:flex items-center gap-1.5 border-r border-border/80 pr-3">
                <Coins className="h-3.5 w-3.5 text-primary" />
                <span className="font-medium">{connected.balance} ETH</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="h-6 w-6 rounded-full bg-gradient-to-br from-primary to-accent" />
                <span className="font-mono text-xs">{connected.address}</span>
              </span>
            </button>
          ) : (
            <Button
              onClick={onConnectClick}
              className="rounded-full bg-primary text-primary-foreground font-semibold hover:opacity-90 glow-emerald"
            >
              <Wallet className="mr-2 h-4 w-4" />
              Connect Wallet
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

/* ---------- Hero ---------- */

function Hero({ onExplore, onLaunch }: { onExplore: () => void; onLaunch: () => void }) {
  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <div className="absolute inset-0 bg-grid opacity-40" />
      <div className="absolute -top-40 left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute top-40 right-0 h-[400px] w-[400px] rounded-full bg-accent/20 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            Milestone-based escrow · Audited contracts
          </div>
          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
            Decentralizing the <span className="text-gradient">Future of Crowdfunding.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground sm:text-lg">
            Every campaign on ChainFund is funded milestone-by-milestone and locked securely in
            automated on-chain agreements. Backers stay protected, builders stay accountable.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              size="lg"
              onClick={onExplore}
              className="rounded-full bg-primary text-primary-foreground font-semibold hover:opacity-90 glow-emerald"
            >
              Explore Campaigns
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={onLaunch}
              className="rounded-full border-border bg-card/40 backdrop-blur hover:bg-card"
            >
              <Rocket className="mr-2 h-4 w-4" />
              Launch a Campaign
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Stats ---------- */

function StatsRibbon({ funded, active, backers }: { funded: string; active: number; backers: string }) {
  const items = [
    { label: "Total Funded", value: `${funded} ETH`, icon: Coins },
    { label: "Active Campaigns", value: String(active), icon: Layers },
    { label: "Total Backers", value: backers, icon: Users },
  ];
  return (
    <section id="stats" className="border-b border-border/60 bg-card/30">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-px overflow-hidden bg-border/60 sm:grid-cols-3">
        {items.map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-background/60 px-6 py-8 backdrop-blur">
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
              <Icon className="h-3.5 w-3.5 text-primary" />
              {label}
            </div>
            <div className="mt-2 font-display text-3xl font-bold sm:text-4xl">{value}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Campaigns ---------- */

function CampaignsGrid({
  campaigns,
  onSelect,
  onLaunch,
}: {
  campaigns: Campaign[];
  onSelect: (id: string) => void;
  onLaunch: () => void;
}) {
  return (
    <section id="campaigns" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-primary">
            <Zap className="h-3.5 w-3.5" /> Live on mainnet
          </div>
          <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
            Active Campaigns
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Back verified projects with escrowed, milestone-based funding.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={onLaunch}
          className="shrink-0 rounded-full border-border bg-card/40 hover:bg-card"
        >
          <Plus className="mr-2 h-4 w-4" />
          <span className="hidden sm:inline">New Campaign</span>
          <span className="sm:hidden">New</span>
        </Button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {campaigns.map((c) => (
          <CampaignCard key={c.id} c={c} onClick={() => onSelect(c.id)} />
        ))}
      </div>
    </section>
  );
}

function CampaignCard({ c, onClick }: { c: Campaign; onClick: () => void }) {
  const pct = Math.min(100, (c.raisedEth / c.goalEth) * 100);
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:border-primary/40 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/10">
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={c.coverImage}
          alt={c.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" />
        <Badge className="absolute left-3 top-3 border-0 bg-background/80 text-foreground backdrop-blur-md">
          {c.category}
        </Badge>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-semibold leading-snug">{c.title}</h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted-foreground">
          {c.shortDescription}
        </p>

        <div className="mt-5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-primary">{pct.toFixed(0)}% funded</span>
            <span className="text-muted-foreground">{c.daysRemaining} days left</span>
          </div>
          <Progress value={pct} className="mt-2 h-1.5 bg-secondary [&>div]:bg-gradient-to-r [&>div]:from-primary [&>div]:to-accent" />
          <div className="mt-3 flex items-baseline justify-between text-sm">
            <span>
              <span className="font-semibold">{c.raisedEth.toFixed(1)}</span>
              <span className="text-muted-foreground"> / {c.goalEth} ETH</span>
            </span>
            <span className="text-xs text-muted-foreground">{c.backers.toLocaleString()} backers</span>
          </div>
        </div>

        <Button
          onClick={onClick}
          className="mt-5 w-full rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90"
        >
          View & Back Project
        </Button>
      </div>
    </article>
  );
}

/* ---------- Wallet Modal ---------- */

function WalletModal({
  open,
  onOpenChange,
  onSelect,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSelect: (id: string) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-border bg-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Connect a wallet</DialogTitle>
          <DialogDescription>
            Choose how you'd like to sign in. Your keys, your rules.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          {WALLETS.map((w) => (
            <button
              key={w.id}
              onClick={() => onSelect(w.id)}
              className="group flex items-center gap-4 rounded-xl border border-border bg-background/60 p-3.5 text-left transition-all hover:border-primary/50 hover:bg-background"
            >
              <span className={`h-10 w-10 shrink-0 rounded-lg bg-gradient-to-br ${w.color}`} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{w.name}</span>
                <span className="block text-xs text-muted-foreground">{w.desc}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
            </button>
          ))}
        </div>
        <p className="text-center text-xs text-muted-foreground">
          By connecting, you agree to ChainFund's Terms.
        </p>
      </DialogContent>
    </Dialog>
  );
}

/* ---------- Campaign Detail Modal ---------- */

function CampaignDetailModal({
  campaign,
  onOpenChange,
  onContribute,
  connected,
  onConnect,
}: {
  campaign: Campaign | null;
  onOpenChange: (o: boolean) => void;
  onContribute: (id: string, amount: number) => Promise<void> | void;
  connected: boolean;
  onConnect: () => void;
}) {
  const [amount, setAmount] = useState("");
  const [pending, setPending] = useState(false);

  if (!campaign) return null;
  const pct = Math.min(100, (campaign.raisedEth / campaign.goalEth) * 100);

  const submit = async () => {
    setPending(true);
    await onContribute(campaign.id, parseFloat(amount));
    setPending(false);
    setAmount("");
  };

  return (
    <Dialog open={!!campaign} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-border bg-card sm:max-w-3xl p-0">
        <div className="relative aspect-[16/7] overflow-hidden rounded-t-xl">
          <img src={campaign.coverImage} alt={campaign.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
          <Badge className="absolute left-4 top-4 border-0 bg-background/80 backdrop-blur">
            {campaign.category}
          </Badge>
        </div>
        <div className="p-6 sm:p-8 -mt-4">
          <DialogHeader className="text-left">
            <DialogTitle className="font-display text-2xl sm:text-3xl">{campaign.title}</DialogTitle>
            <DialogDescription className="flex items-center gap-2 text-xs">
              <span className="h-5 w-5 rounded-full bg-gradient-to-br from-primary to-accent" />
              <span>{campaign.creator.name}</span>
              <span className="font-mono text-muted-foreground">· {campaign.creator.address}</span>
            </DialogDescription>
          </DialogHeader>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
            <div className="min-w-0">
              <h4 className="text-sm font-semibold uppercase tracking-widest text-primary">The Project</h4>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{campaign.story}</p>
              <div className="mt-6 grid grid-cols-3 gap-3">
                {[
                  { label: "Raised", value: `${campaign.raisedEth.toFixed(1)} ETH` },
                  { label: "Goal", value: `${campaign.goalEth} ETH` },
                  { label: "Backers", value: campaign.backers.toLocaleString() },
                ].map((s) => (
                  <div key={s.label} className="rounded-lg border border-border bg-background/50 p-3">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{s.label}</div>
                    <div className="mt-1 font-display text-lg font-semibold">{s.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-background/60 p-5">
              <div className="text-xs uppercase tracking-widest text-primary">Back this Project</div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="font-semibold">{pct.toFixed(0)}%</span>
                <span className="text-muted-foreground">{campaign.daysRemaining} days left</span>
              </div>
              <Progress value={pct} className="mt-2 h-1.5 bg-secondary [&>div]:bg-gradient-to-r [&>div]:from-primary [&>div]:to-accent" />

              <div className="mt-5 space-y-3">
                <Label className="text-xs" htmlFor="contrib">Contribution amount</Label>
                <div className="relative">
                  <Input
                    id="contrib"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="pr-14 bg-background text-lg font-semibold"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-semibold text-muted-foreground">
                    ETH
                  </span>
                </div>
                <div className="flex gap-2">
                  {[0.1, 0.5, 1].map((v) => (
                    <button
                      key={v}
                      onClick={() => setAmount(String(v))}
                      className="flex-1 rounded-md border border-border bg-background/60 px-2 py-1.5 text-xs hover:border-primary/50"
                    >
                      {v} ETH
                    </button>
                  ))}
                </div>
                {connected ? (
                  <Button
                    onClick={submit}
                    disabled={pending}
                    className="w-full rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 glow-emerald"
                  >
                    {pending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing transaction…
                      </>
                    ) : (
                      "Submit Contribution"
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={onConnect}
                    className="w-full rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90"
                  >
                    <Wallet className="mr-2 h-4 w-4" />
                    Connect wallet to back
                  </Button>
                )}
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  Funds are held in escrow and released to the creator only as milestones are met.
                </p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ---------- Create Campaign Modal ---------- */

function CreateCampaignModal({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onCreate: (c: Campaign) => void;
}) {
  const [form, setForm] = useState({
    title: "",
    category: CATEGORIES[0],
    shortDescription: "",
    goalEth: "",
    days: "",
    coverImage: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const canSubmit =
    form.title.trim() &&
    form.shortDescription.trim() &&
    parseFloat(form.goalEth) > 0 &&
    parseInt(form.days) > 0;

  const submit = () => {
    if (!canSubmit) {
      toast.error("Fill in all required fields");
      return;
    }
    setSubmitting(true);
    toast.loading("Deploying contract…", { id: "deploy" });
    setTimeout(() => {
      const c: Campaign = {
        id: `c-${Date.now()}`,
        title: form.title.trim(),
        category: form.category,
        shortDescription: form.shortDescription.trim(),
        story: form.shortDescription.trim(),
        creator: { name: "You", address: "0x7a3f…4e2b" },
        coverImage:
          form.coverImage.trim() ||
          "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=1280&q=80",
        goalEth: parseFloat(form.goalEth),
        raisedEth: 0,
        daysRemaining: parseInt(form.days),
        backers: 0,
      };
      toast.dismiss("deploy");
      onCreate(c);
      setForm({
        title: "",
        category: CATEGORIES[0],
        shortDescription: "",
        goalEth: "",
        days: "",
        coverImage: "",
      });
      setSubmitting(false);
    }, 1200);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-border bg-card sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Launch a Campaign</DialogTitle>
          <DialogDescription>
            Deploy a milestone-based funding contract in seconds.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 pt-2">
          <Field label="Project name">
            <Input
              placeholder="e.g. Photon — Zero-knowledge messaging"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Category">
              <Select value={form.category} onValueChange={(v) => set("category", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Duration (days)">
              <Input
                type="number"
                min={1}
                placeholder="30"
                value={form.days}
                onChange={(e) => set("days", e.target.value)}
              />
            </Field>
          </div>

          <Field label="Short description">
            <Textarea
              rows={3}
              placeholder="What are you building, and what will backers get?"
              value={form.shortDescription}
              onChange={(e) => set("shortDescription", e.target.value)}
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Funding goal (ETH)">
              <Input
                type="number"
                min={0}
                step="0.01"
                placeholder="250"
                value={form.goalEth}
                onChange={(e) => set("goalEth", e.target.value)}
              />
            </Field>
            <Field label="Cover image URL">
              <Input
                placeholder="https://…"
                value={form.coverImage}
                onChange={(e) => set("coverImage", e.target.value)}
              />
            </Field>
          </div>
        </div>

        <DialogFooter className="mt-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-lg"
          >
            Cancel
          </Button>
          <Button
            onClick={submit}
            disabled={submitting}
            className="rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 glow-emerald"
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Deploying…
              </>
            ) : (
              <>
                <Rocket className="mr-2 h-4 w-4" />
                Deploy Campaign
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs uppercase tracking-widest text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

/* ---------- Footer ---------- */

function Footer() {
  return (
    <footer className="border-t border-border/60 bg-card/30">
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
          <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
          <span className="truncate">© {new Date().getFullYear()} ChainFund · Contracts audited by Sherlock</span>
        </div>
        <div className="flex shrink-0 items-center gap-3 text-muted-foreground">
          <a href="#" aria-label="Twitter" className="hover:text-foreground"><Twitter className="h-4 w-4" /></a>
          <a href="#" aria-label="GitHub" className="hover:text-foreground"><Github className="h-4 w-4" /></a>
        </div>
      </div>
    </footer>
  );
}
