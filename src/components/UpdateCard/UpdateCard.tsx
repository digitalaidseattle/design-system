import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Typography from "@mui/material/Typography";
import { LinkIcon, StarIcon } from "../../icons";
import { rd, sp, withSx, type Sx } from "../../mui/sx";

/**
 * UpdateCard: one dated progress update on a venture page.
 *
 * Figma mapping: none yet (from the "Story first" venture page wireframe).
 * `highlighted` is the pinned update: yellow background, a "Highlighted update" label
 * and an optional big figure (`stat`).
 */
export interface UpdateCardProps {
  /** ISO date, e.g. "2026-10-07". */
  date: string;
  title: string;
  description: string;
  /** Link to the work. */
  href?: string;
  linkLabel?: string;
  imageSrc?: string;
  imageAlt?: string;
  highlighted?: boolean;
  /** A figure shown on a highlighted update, e.g. "< 1 min" + "per checkout". */
  stat?: { value: string; label: string };
  /** Heading level for the title, to fit the page outline. */
  headingLevel?: 2 | 3;
  sx?: Sx;
}

/** "2026-10-07" → "Oct 7, 2026". */
export const formatUpdateDate = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(iso));

export function UpdateCard({
  date,
  title,
  description,
  href,
  linkLabel = "See the work on GitHub",
  imageSrc,
  imageAlt = "",
  highlighted = false,
  stat,
  headingLevel = 3,
  sx,
}: UpdateCardProps) {
  return (
    <Card
      component="article"
      sx={withSx(
        {
          display: "flex",
          width: "100%",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { md: "center" },
          gap: sp.lg,
          p: { xs: sp.lg, md: sp.xl },
          color: "ds.text.primary",
          ...(highlighted && { bgcolor: "ds.bg.accentSubtle" }),
        },
        sx,
      )}
    >
      {highlighted && stat && (
        <Box sx={{ flexShrink: 0, width: { md: 200 } }}>
          <Typography variant="displayLarge" component="p">
            {stat.value}
          </Typography>
          <Typography variant="labelMedium" component="p" color="ds.text.secondary">
            {stat.label}
          </Typography>
        </Box>
      )}
      <Box sx={{ display: "flex", flex: 1, minWidth: 0, flexDirection: "column", alignItems: "flex-start", gap: sp.xs }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: sp["2xs"], color: "ds.text.secondary" }}>
          {highlighted && <StarIcon sx={{ fontSize: 16 }} />}
          <Typography variant="labelMedium" component="p">
            {highlighted && "Highlighted update · "}
            <time dateTime={date}>{formatUpdateDate(date)}</time>
          </Typography>
        </Box>
        <Typography variant={highlighted ? "titleLarge" : "titleMedium"} component={`h${headingLevel}`}>
          {title}
        </Typography>
        <Typography variant="bodyMedium">{description}</Typography>
        {href && (
          <Button variant="outlined" href={href} startIcon={<LinkIcon />}>
            {linkLabel}
          </Button>
        )}
      </Box>
      {imageSrc && (
        <Box
          component="img"
          src={imageSrc}
          alt={imageAlt}
          sx={{ width: { xs: "100%", md: 216 }, height: 128, flexShrink: 0, objectFit: "cover", borderRadius: rd.sm }}
        />
      )}
    </Card>
  );
}
