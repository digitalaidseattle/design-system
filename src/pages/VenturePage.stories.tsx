import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import LinearProgress from "@mui/material/LinearProgress";
import Link from "@mui/material/Link";
import Skeleton from "@mui/material/Skeleton";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import { visuallyHidden } from "@mui/utils";
import {
  BuildIcon,
  CodeIcon,
  EmptyState,
  ErrorIcon,
  focusRing,
  Footer,
  formatUpdateDate,
  Header,
  HelpIcon,
  IconCard,
  InfoIcon,
  layout,
  OpenInNewIcon,
  rd,
  RefreshIcon,
  sp,
  StatusBadge,
  TeamCard,
  TrendingUpIcon,
  UpdateCard,
  type ProjectStatus,
  type Sx,
  type UpdateCardProps,
} from "../index";
import { partnerLogo, projectPhoto } from "../stories/placeholders";

/* Venture page, wireframe A ("Story first"). All content below is sample data. */

const stages = ["Discovery", "Design", "Build", "Pilot", "Handoff"];
const DAY = 24 * 60 * 60 * 1000;
/** A page whose newest update is older than this shows the "stale" notice. */
const STALE_AFTER_DAYS = 60;

type Update = Pick<UpdateCardProps, "date" | "title" | "description" | "href" | "imageSrc" | "imageAlt" | "stat">;

interface Venture {
  name: string;
  status: ProjectStatus;
  summary: string;
  logoSrc: string;
  appUrl?: string;
  /** Leave out for a private repo: no "View the code" button. */
  codeUrl?: string;
  /** Index into the five stages. */
  stage: number;
  stageNote: string;
  highlight?: Update;
  stats: { value: string; label: string }[];
  tech: string[];
  updates: Update[];
  screenshots: { caption: string; src: string }[];
  team: string[];
}

const body = "[2 to 3 sentences on what changed and why it matters.]";

const venture: Venture = {
  name: "Plymouth Housing",
  status: "Active",
  summary: "[One sentence: what we're building, and who it helps.]",
  logoSrc: partnerLogo("Partner"),
  appUrl: "#",
  codeUrl: "#",
  stage: 3,
  stageNote: "[One-line stage note, for example: Piloting with staff at two buildings]",
  highlight: {
    date: "2026-09-09",
    title: "Staff hand out items in under a minute",
    description: "[2 to 3 sentences on what changed for the partner's staff or residents.]",
    stat: { value: "< 1 min", label: "per checkout, down from [X min]" },
  },
  stats: [
    { value: "99 code changes", label: "In the last 6 months" },
    { value: "6 volunteers", label: "Have contributed code" },
    { value: "Oct 7", label: "Last activity" },
  ],
  tech: ["TypeScript", "React", "Supabase", "Vercel"],
  updates: [
    { date: "2026-10-07", title: "New volunteers can start coding in minutes", description: body, href: "#" },
    { date: "2026-10-01", title: "Automated tests now guard every checkout", description: body },
    { date: "2026-09-24", title: "A new volunteer joined the team", description: body },
    { date: "2026-09-18", title: "Inventory refreshes itself on the home screen", description: body, href: "#",
      imageSrc: projectPhoto("Screenshot"), imageAlt: "Inventory on the home screen" },
    { date: "2026-09-02", title: "Staff can look up residents by name", description: body },
    { date: "2026-08-26", title: "Version 1.5.2 is live", description: body, href: "#" },
    { date: "2026-08-04", title: "Version 1.4 adds catalog and resident management", description: body, href: "#" },
  ],
  screenshots: ["Checkout", "Inventory", "Resident lookup", "Catalog", "Item detail", "Reports"].map((caption) => ({
    caption,
    src: projectPhoto(caption),
  })),
  team: ["Project manager", "Designer", "Engineer", "Engineer", "Engineer", "QA"],
};

const newVenture: Venture = {
  ...venture,
  codeUrl: undefined,
  stage: 1,
  highlight: undefined,
  stats: [],
  tech: [],
  updates: [{ date: "2026-10-12", title: "Discovery kicks off with Plymouth Housing staff", description: body }],
  screenshots: [],
  team: ["Project manager", "Engineer"],
};

const emptyVenture: Venture = { ...newVenture, stage: 0, updates: [] };

/* ---------- Page layout helpers ---------- */

function Section({ children, bg = "ds.bg.default", width = layout.contentWidth, sx }: { children: ReactNode; bg?: string; width?: number; sx?: object }) {
  return (
    <Box component="section" sx={{ bgcolor: bg }}>
      <Box
        sx={{
          mx: "auto", maxWidth: width, display: "flex", flexDirection: "column", alignItems: "center",
          gap: sp["2xl"], px: { xs: sp.md, lg: 0 }, py: { xs: sp["2xl"], md: sp["4xl"] }, ...sx,
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

function SectionTitle({ children, intro }: { children: ReactNode; intro?: string }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: sp.xs, textAlign: "center" }}>
      <Typography variant="headlineLarge" component="h2" color="ds.text.primary">
        {children}
      </Typography>
      {intro && (
        <Typography variant="bodyMedium" color="ds.text.secondary">
          {intro}
        </Typography>
      )}
    </Box>
  );
}

const wrapRow = { display: "flex", flexWrap: "wrap", justifyContent: "center", gap: sp.lg } as const;

function StageSteps({ stage }: { stage: number }) {
  const theme = useTheme();
  const narrow = useMediaQuery(theme.breakpoints.down("md"));
  return (
    <Stepper
      activeStep={stage}
      orientation={narrow ? "vertical" : "horizontal"}
      alternativeLabel={!narrow}
      aria-label={`Stage ${stage + 1} of ${stages.length}: ${stages[stage]}`}
      sx={{ width: narrow ? "auto" : "100%" }}
    >
      {stages.map((label, i) => (
        <Step key={label} aria-current={i === stage ? "step" : undefined}>
          <StepLabel>{label}</StepLabel>
        </Step>
      ))}
    </Stepper>
  );
}

/* ---------- Page ---------- */

type LoadState = "ready" | "loading" | "error";

interface VenturePageProps {
  state?: LoadState;
  data?: Venture;
  /** Used to decide whether the page is stale. Fixed in stories so they don't change over time. */
  today?: string;
}

function VenturePage({ state: initialState = "ready", data = venture, today = "2026-10-20" }: VenturePageProps) {
  const [state, setState] = useState<LoadState>(initialState);
  const [showAll, setShowAll] = useState(false);
  const retry = () => {
    setState("loading");
    setTimeout(() => setState("ready"), 1200);
  };

  const lastUpdate = data.updates[0]?.date;
  const stale = lastUpdate !== undefined && (Date.parse(today) - Date.parse(lastUpdate)) / DAY > STALE_AFTER_DAYS;
  const updates = showAll ? data.updates : data.updates.slice(0, 4);

  if (state === "loading") {
    return (
      <Box sx={{ bgcolor: "ds.bg.default" }}>
        <LinearProgress aria-label="Loading venture" sx={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 10 }} />
        <Header activeHref="/projects" />
        <Box component="main">
          <Typography variant="headlineSmall" component="h1" sx={visuallyHidden}>
            Loading venture
          </Typography>
          <Section sx={{ alignItems: "stretch" }}>
            <Box aria-hidden="true" sx={{ display: "flex", flexDirection: "column", gap: sp.lg }}>
              <Skeleton variant="rounded" width={96} height={40} sx={{ borderRadius: rd.full }} />
              <Skeleton variant="text" width="60%" height={72} />
              <Skeleton variant="text" width="80%" height={32} />
              <Skeleton variant="rounded" width={240} height={40} sx={{ borderRadius: rd.full }} />
              <Skeleton variant="rounded" height={64} />
              <Skeleton variant="rounded" height={160} />
              <Skeleton variant="rounded" height={160} />
            </Box>
          </Section>
        </Box>
        <Footer />
      </Box>
    );
  }

  if (state === "error") {
    return (
      <Box sx={{ bgcolor: "ds.bg.default" }}>
        <Header activeHref="/projects" />
        <Box component="main" sx={{ display: "flex", justifyContent: "center", py: sp["4xl"] }}>
          <Typography variant="headlineSmall" component="h1" sx={visuallyHidden}>
            Venture
          </Typography>
          <EmptyState
            tone="error"
            icon={<ErrorIcon />}
            title="We couldn't load this venture"
            description="Check your connection and try again. If it keeps happening, we're probably fixing it."
            action={
              <Button variant="contained" startIcon={<RefreshIcon />} onClick={retry}>
                Try again
              </Button>
            }
          />
        </Box>
        <Footer />
      </Box>
    );
  }

  const crumb: Sx = { color: "ds.text.onDark", ...focusRing(true) };

  return (
    <Box sx={{ bgcolor: "ds.bg.default" }}>
      <Header activeHref="/projects" />
      <Box component="main">
        {/* Hero */}
        <Box sx={{ bgcolor: "ds.bg.brandStrong", color: "ds.text.onDark" }}>
          <Box sx={{ mx: "auto", maxWidth: layout.contentWidth, display: "flex", flexDirection: "column", gap: sp.lg, px: { xs: sp.md, lg: 0 }, pt: sp.xl, pb: sp["3xl"] }}>
            <Breadcrumbs aria-label="Breadcrumb" sx={{ color: "ds.text.onDark" }}>
              <Link href="#" variant="labelMedium" sx={crumb}>Home</Link>
              <Link href="#" variant="labelMedium" sx={crumb}>Projects</Link>
              <Typography variant="labelMedium" aria-current="page">{data.name}</Typography>
            </Breadcrumbs>
            <Box sx={{ display: "flex", flexDirection: { xs: "column-reverse", md: "row" }, alignItems: { md: "center" }, gap: sp["2xl"] }}>
              <Box sx={{ display: "flex", flex: 1, flexDirection: "column", alignItems: "flex-start", gap: sp.lg }}>
                <StatusBadge status={data.status} />
                <Typography variant="displayLarge" component="h1">{data.name}</Typography>
                <Typography variant="bodyLarge">{data.summary}</Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: sp.md }}>
                  {data.appUrl && (
                    <Button variant="contained" color="secondary" href={data.appUrl} startIcon={<OpenInNewIcon />}>
                      Try the app
                    </Button>
                  )}
                  {data.codeUrl && (
                    <Button variant="elevated" href={data.codeUrl} startIcon={<CodeIcon />}>
                      View the code
                    </Button>
                  )}
                </Box>
              </Box>
              <Box component="img" src={data.logoSrc} alt={`${data.name} logo`} sx={{ width: { xs: 120, md: 240 }, aspectRatio: "1", borderRadius: rd.sm }} />
            </Box>
          </Box>
        </Box>

        {stale && lastUpdate && (
          <Box sx={{ mx: "auto", maxWidth: layout.contentWidth, px: { xs: sp.md, lg: 0 }, pt: sp.lg }}>
            <Alert severity="info" role="status" icon={<InfoIcon />}>
              Last updated {formatUpdateDate(lastUpdate)}. Newer progress may not be shown here yet.
            </Alert>
          </Box>
        )}

        <Section>
          <SectionTitle>Where we are</SectionTitle>
          <StageSteps stage={data.stage} />
          <Typography variant="bodyMedium" color="ds.text.secondary" sx={{ textAlign: "center" }}>
            {data.stageNote}
          </Typography>
        </Section>

        <Section bg="ds.bg.surfaceAlt">
          <SectionTitle intro="We built this with Plymouth Housing to solve a real problem for their staff.">Why this matters</SectionTitle>
          <Box sx={{ display: "grid", width: "100%", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: sp.lg }}>
            <IconCard icon={<HelpIcon />} title="The problem" description="[What was hard for the partner before, in their words.]" />
            <IconCard icon={<BuildIcon />} title="What we built" description="[The tool in one or two plain sentences. No jargon.]" />
            <IconCard icon={<TrendingUpIcon />} title="The impact" description="[A concrete result with a number and a unit.]" />
          </Box>
        </Section>

        {data.highlight && (
          <Section sx={{ pb: 0 }}>
            <UpdateCard {...data.highlight} highlighted headingLevel={2} />
          </Section>
        )}

        {data.stats.length > 0 && (
          <Section>
            <SectionTitle intro="Pulled from GitHub automatically.">At a glance</SectionTitle>
            <Box sx={{ display: "grid", width: "100%", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: sp.lg }}>
              {data.stats.map((s) => (
                <Card key={s.label} sx={{ p: sp.lg, textAlign: "center", color: "ds.text.primary" }}>
                  <Typography variant="titleLarge" component="p">{s.value}</Typography>
                  <Typography variant="bodyMedium">{s.label}</Typography>
                </Card>
              ))}
            </Box>
            <Box sx={{ ...wrapRow, alignItems: "center", gap: sp.xs }}>
              <Typography variant="labelMedium" color="ds.text.secondary">Built with</Typography>
              {data.tech.map((t) => (
                <Chip key={t} label={t} variant="outlined" />
              ))}
            </Box>
          </Section>
        )}

        <Section bg="ds.bg.surfaceAlt">
          <SectionTitle>Latest updates</SectionTitle>
          {data.updates.length === 0 ? (
            <EmptyState
              headingLevel={3}
              icon={<InfoIcon />}
              title="No updates yet"
              description="This venture is just getting started. Check back soon."
            />
          ) : (
            <Box sx={{ display: "flex", width: "100%", flexDirection: "column", gap: sp.md }}>
              {updates.map((u) => (
                <UpdateCard key={u.title} {...u} />
              ))}
            </Box>
          )}
          {!showAll && data.updates.length > 4 && (
            <Button variant="outlined" onClick={() => setShowAll(true)}>
              See all {data.updates.length} updates
            </Button>
          )}
        </Section>

        {data.screenshots.length > 0 && (
          <Section>
            <SectionTitle>Screenshots</SectionTitle>
            <Box sx={{ display: "grid", width: "100%", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: sp.lg }}>
              {data.screenshots.map((s) => (
                <Box component="figure" key={s.caption} sx={{ m: 0, display: "flex", flexDirection: "column", gap: sp.xs }}>
                  <Box component="img" src={s.src} alt="" sx={{ width: "100%", aspectRatio: "16 / 10", objectFit: "cover", borderRadius: rd.sm }} />
                  <Typography variant="labelMedium" component="figcaption" color="ds.text.secondary">{s.caption}</Typography>
                </Box>
              ))}
            </Box>
          </Section>
        )}

        {data.team.length > 0 && (
          <Section bg="ds.bg.surfaceAlt">
            <SectionTitle intro="Volunteers who have worked on this venture.">The team</SectionTitle>
            <Box sx={wrapRow}>
              {data.team.map((role, i) => (
                <TeamCard key={i} name="[Name]" role={role} />
              ))}
            </Box>
          </Section>
        )}

        <Section>
          <SectionTitle intro="[Short line inviting volunteers and nonprofits to get involved.]">Help build what's next</SectionTitle>
          <Box sx={wrapRow}>
            <Button variant="contained" href="#">Volunteer with us</Button>
            <Button variant="outlined" href="#">Partner with us</Button>
          </Box>
        </Section>
      </Box>
      <Footer />
    </Box>
  );
}

const meta = {
  title: "Pages/Venture",
  component: VenturePage,
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "large" } },
  tags: ["!autodocs"],
} satisfies Meta<typeof VenturePage>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Every section has data. "See all updates" works. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "See all 7 updates" }));
    await expect(c.getByRole("heading", { name: "Version 1.5.2 is live" })).toBeVisible();
    await expect(c.queryByRole("status")).toBeNull();
  },
};

export const Mobile: Story = { globals: { viewport: { value: "small" } } };

/** No updates, stats or screenshots yet. Sections without data are hidden. */
export const Empty: Story = {
  args: { data: emptyVenture },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("heading", { name: "No updates yet" })).toBeVisible();
    await expect(c.queryByRole("heading", { name: "Screenshots" })).toBeNull();
    await expect(c.queryByRole("link", { name: "View the code" })).toBeNull();
  },
};

/** A young venture: private repo, no screenshots, one update (wireframe "Sparse data"). */
export const NewVenture: Story = { args: { data: newVenture } };

/** First load: top progress bar plus skeletons. */
export const Loading: Story = { args: { state: "loading" } };

/** Loading failed. "Try again" reloads (simulated). */
export const LoadError: Story = {
  args: { state: "error" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("alert")).toBeVisible();
    await expect(c.getByRole("button", { name: "Try again" })).toBeVisible();
  },
};

/** The newest update is more than 60 days old. */
export const StaleData: Story = {
  args: { today: "2026-12-28" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("status")).toHaveTextContent("Last updated Oct 7, 2026");
  },
};
