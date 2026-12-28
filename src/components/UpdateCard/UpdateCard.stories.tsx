import type { Meta, StoryObj } from "@storybook/react-vite";
import Box from "@mui/material/Box";
import { sp } from "../../mui/sx";
import { projectPhoto } from "../../stories/placeholders";
import { UpdateCard } from "./UpdateCard";

const meta = {
  title: "Cards/UpdateCard",
  component: UpdateCard,
  args: {
    date: "2026-10-01",
    title: "Automated tests now guard every checkout",
    description: "[2 to 3 sentences on what changed and why it matters.]",
    sx: { maxWidth: 832 },
  },
  parameters: { layout: "padded" },
  globals: { backgrounds: { value: "surface" } },
} satisfies Meta<typeof UpdateCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithLink: Story = { args: { href: "#" } };
export const WithImage: Story = { args: { imageSrc: projectPhoto("Screenshot"), imageAlt: "Inventory screen" } };
export const Highlighted: Story = {
  args: { highlighted: true, title: "Staff hand out items in under a minute", stat: { value: "< 1 min", label: "per checkout" } },
};
export const AllVariants: Story = {
  render: (args) => (
    <Box sx={{ display: "flex", flexDirection: "column", gap: sp.md }}>
      <UpdateCard {...args} />
      <UpdateCard {...args} href="#" />
      <UpdateCard {...args} imageSrc={projectPhoto("Screenshot")} imageAlt="Inventory screen" />
      <UpdateCard {...args} highlighted stat={{ value: "< 1 min", label: "per checkout" }} />
    </Box>
  ),
};
