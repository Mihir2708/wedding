import Ceremonies from "@/components/sections/Ceremonies";
import Countdown from "@/components/sections/Countdown";
import Couple from "@/components/sections/Couple";
import Finale from "@/components/sections/Finale";
import Hero from "@/components/sections/Hero";
import Invitation from "@/components/sections/Invitation";
import Rsvp from "@/components/sections/Rsvp";
import SaveTheDate from "@/components/sections/SaveTheDate";
import Story from "@/components/sections/Story";
import Venue from "@/components/sections/Venue";

export default function HomePage() {
  return (
    <main id="main">
      <Hero />
      <SaveTheDate />
      <Countdown />
      <Invitation />
      <Couple />
      <Story />
      <Ceremonies />
      <Venue />
      <Rsvp />
      <Finale />
    </main>
  );
}
