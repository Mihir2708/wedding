"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { use, useEffect, useMemo, useRef } from "react";
import { between, cue, onStageEvent, settle, storyPosition } from "@/lib/cues";
import siteContent from "@/lib/siteContent";
import InSlot, { useSlot } from "../InSlot";
import InTrack from "../InTrack";
import Later from "../Later";
import { timeLeft } from "@/lib/countdown";
import { titleFont } from "../lib/fonts";
import { backcloth, gold, ruby, rubyPanel, teak } from "../lib/materials";
import { Pendulum } from "../lib/pendulum";
import { prefersReducedMotion } from "../lib/quality";
import { getSlot, readTrack } from "../lib/slots";
import { pointer, stage, useHomeView } from "../lib/stage";
import Arrival from "../parts/Arrival";
import { PaperWall } from "../parts/Atmosphere";
import Ceremony from "../parts/Ceremonies";
import Chain from "../parts/Chain";
import EnamelFrame from "../parts/EnamelFrame";
import FlipNumber from "../parts/FlipNumber";
import FlowerSpray from "../parts/FlowerSpray";
import FoldingPanel from "../parts/FoldingPanel";
import GardenView from "../parts/GardenView";
import InvitationCard from "../parts/InvitationCard";
import Mandala from "../parts/Mandala";
import PeacockLamp from "../parts/PeacockLamp";
import VelvetScroll, { SCROLL } from "../parts/VelvetScroll";
import VenueMap from "../parts/VenueMap";

const here = () => stage.world === "paper";
const { countdown, couple, events, story } = siteContent;

/**
 * Two great mandalas that stay in the corners through the whole paper world,
 * as in a printed invitation. They roll in through the gate's light, draw
 * back when a scene needs room, and roll away before the village.
 */
function CornerMandalas() {
  const { width, height } = useHomeView();
  const narrow = width < height * 1.45;
  const lower = narrow ? Math.min(width * 0.36, height * 0.4) : Math.min(height * 0.42, width * 0.25);
  const upper = lower * 0.8;
  const [inLow, inHigh] = narrow ? [-0.78, -0.77] : [-0.55, -0.4];
  const top = narrow ? height * 0.3 : height / 2 - upper * 0.12;
  const discs = useRef([]);
  const eased = useRef({ back: 0, scroll: 0 });

  useFrame(({ clock, size }, delta) => {
    if (!here()) return;
    const arrive = settle(cue("hero").p, 0.94, 1, 0.8);
    const finale = readTrack("finale", size.height);
    const leave = finale ? between(finale.enter, 0.1, 0.8) : 0;
    const busy = ["invitation", "story", "events"].reduce((most, name) => {
      const track = readTrack(name, size.height);
      return track ? Math.max(most, between(track.enter, 0.3, 1) - between(track.exit, 0, 0.7)) : most;
    }, 0);
    const now = eased.current;
    now.back += (busy - now.back) * Math.min(1, delta * 3);
    const t = clock.elapsedTime;
    [[-1, lower, inLow, -height / 2 + lower * (narrow ? 0.5 : 0.3)], [1, upper, inHigh, top]].forEach(([side, r, inset, y], i) => {
      const disc = discs.current[i];
      const away = 1 - arrive + leave + now.back * (narrow ? 0.18 : 0.3);
      disc.position.set(side * (width / 2 - r * inset + away * r * 1.7), y + Math.sin(t * 0.35 + i * 2) * 0.06 + side * away * -0.7, -0.85);
      disc.rotation.z = away * -side * 2.4;
      disc.scale.setScalar(r * (1 + Math.sin(t * 0.5 + i) * 0.008));
    });
  });
  return [0, 1].map((i) => (
    <group key={i} ref={(node) => { if (node) discs.current[i] = node; }}>
      <Mandala turn={i ? -0.55 : 0.5} drift={i ? -0.07 : 0.06} active={here} />
    </group>
  ));
}

/** Small mandala medallion that spins in between two scenes. */
function Emblem({ cueName }) {
  const all = useRef(null);
  useFrame(({ clock }) => {
    if (!here()) return;
    const come = settle(cue(cueName).p, 0, 0.7, 1.6);
    all.current.scale.setScalar(Math.max(0.001, come));
    all.current.rotation.set((1 - come) * 2.5 + pointer.y * 0.3, (1 - come) * 5 + Math.sin(clock.elapsedTime * 0.6) * 0.35 + pointer.x * 0.4, 0);
    all.current.position.z = (1 - come) * 3 + 0.1;
  });
  return <group ref={all}><Mandala turn={1.2} drift={0.18} active={here} /></group>;
}

/** Gold rosette that a chain hangs from. */
function Hook() {
  return (
    <>
      <mesh material={gold()} scale={[1, 1, 0.4]} castShadow><sphereGeometry args={[0.13, 24, 14]} /></mesh>
      <mesh material={gold()} castShadow><torusGeometry args={[0.15, 0.03, 8, 28]} /></mesh>
      <mesh material={ruby()} position-z={0.05} scale={[1, 1, 0.5]}><sphereGeometry args={[0.055, 16, 10]} /></mesh>
    </>
  );
}

/** Hung from two chains: drops, swings, comes to rest, then opens. */
function HangingWindow({ cueName }) {
  const all = useRef(null);
  const swing = useMemo(() => new Pendulum({ stiffness: 11, damping: 1.4, breeze: 0.12 }), []);
  const slot = useSlot();
  useFrame(({ clock }, delta) => {
    if (!slot.current.visible) return;
    const { p } = cue(cueName);
    const come = settle(p, 0, 0.42, 1.1);
    swing.step(clock.elapsedTime, Math.min(delta, 0.05));
    const quiet = 1 - between(p, 0.4, 0.62) * 0.82; // steadier once there is text on it
    all.current.position.y = 2 - (1 - come) * 3.4; // rises from below, clear of the heading
    all.current.rotation.set(swing.x * 0.35 * quiet, pointer.x * 0.05, swing.z * 0.3 * quiet + (1 - come) * 0.22);
  });
  return (
    <group ref={all} position-y={2}>
      {[-1.75, 1.75].map((x) => <group key={x} position-x={x}><Hook /><Chain length={0.66} link={0.055} /></group>)}
      <group position-y={-2}>
        <EnamelFrame shape="wide" colour="marigold" opens={[cueName, 0.42, 0.8]}>
          <mesh position={[0, -0.05, -0.14]} material={backcloth()} receiveShadow><planeGeometry args={[3.6, 2.2]} /></mesh>
        </EnamelFrame>
      </group>
    </group>
  );
}

/** One countdown arch on a gold chain, with a split-flap number inside. */
function HangingArch({ colour, label, index }) {
  const swing = useRef(null);
  const still = useMemo(() => prefersReducedMotion(), []);
  const slot = useSlot();
  const weight = useMemo(() => new Pendulum({ phase: index * 0.35, stiffness: 13 + index * 0.4, damping: 0.75, breeze: 0.4 }), [index]);
  const spin = useRef({ angle: 0, speed: 0 });
  const reach = 1.95;

  useEffect(() => onStageEvent((event) => {
    if (event.type !== "nudge" || event.name !== `arch-${index}` || still) return;
    spin.current.speed += 9;
    weight.kick(1.6, 1.2);
  }), [index, still, weight]);

  useFrame(({ clock }, rawDelta) => {
    if (!slot.current.visible) return;
    if (still) return;
    const delta = Math.min(rawDelta, 0.05);
    /* The pointer brushes past and sets the arch swinging. */
    const box = getSlot(`arch-${index}`);
    const inside = Math.abs(pointer.px - box.left - box.width / 2) < box.width * 0.6 && Math.abs(pointer.py + window.scrollY - box.top - box.height / 2) < box.height * 0.6;
    if (inside) weight.kick(0, Math.max(-40, Math.min(40, pointer.speed)) * 0.012);
    weight.step(clock.elapsedTime, delta);
    /* A twisted chain unwinds in whole turns. */
    const s = spin.current;
    s.speed += (-Math.sin(s.angle) * 10 - s.speed * 0.9) * delta;
    s.angle += s.speed * delta;

    const { p } = cue("countdown");
    const come = settle(p, index * 0.13, 0.5 + index * 0.13, 1.9);
    const node = swing.current;
    /* Swings in from its own side of the page, below the heading. */
    const from = box.left + box.width / 2 < window.innerWidth / 2 ? -1 : 1;
    node.position.set(from * (1 - come) * 9, reach + Math.max(0, 1 - come) * 0.8, 0.1);
    node.rotation.set(weight.x * 1.2, s.angle + Math.sin(clock.elapsedTime * 0.5 + index) * 0.16, weight.z * 0.85 + (1 - come) * 0.9 * from);
  });

  return (
    <group ref={swing} position={[0, reach, 0.1]}>
      <Hook />
      <Chain length={reach - 1.12} link={0.05} />
      <group position-y={-reach}>
        <EnamelFrame shape="arch" colour={colour} label={label}>
          <mesh position={[0, 0.2, -0.12]} material={rubyPanel()} receiveShadow><planeGeometry args={[1.02, 1.36]} /></mesh>
          <FlipNumber read={() => timeLeft()[index]} delay={index === 3 ? 0 : 0.12} position={[0, 0.04, -0.02]} scale={0.92} />
        </EnamelFrame>
      </group>
    </group>
  );
}

const arches = ["marigold", "cobalt", "magenta", "peacock"];
const units = Object.values(countdown.units);

/** Sides and back of the box behind a picture, seen when the frame turns. */
function Casket() {
  return (
    <>
      <mesh material={teak()} position-z={-0.36} castShadow><boxGeometry args={[2.36, 3.46, 0.04]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} material={teak()} position={[s * 1.18, 0, -0.18]}><boxGeometry args={[0.05, 3.5, 0.38]} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={s} material={teak()} position={[0, s * 1.74 + 0.02, -0.18]}><boxGeometry args={[2.4, 0.05, 0.38]} /></mesh>)}
    </>
  );
}

function Portrait({ who, colour, side }) {
  return (
    <InSlot name={who} width={3.3} height={4.3}>
      <Arrival cueName={who} from={0} to={0.5} side={side}>
        <EnamelFrame colour={colour} opens={[who, 0.42, 0.78]}>
          <Casket /><GardenView y={0.05} hour={who === "groom" ? "dusk" : "dawn"} photo={couple[who].photo} reveal={() => between(cue(who).p, 0.46, 0.92)} />
        </EnamelFrame>
        <FlowerSpray cueName={who} from={0.5} to={1} mirror={side} />
      </Arrival>
    </InSlot>
  );
}

function FamilyWindow({ side, colour }) {
  const name = `family-${side}`;
  return (
    <InSlot name={name} width={3.9} height={4.1}>
      <Arrival cueName={name} from={0} to={0.45} side={side === "bride" ? -1 : 1} flat>
        <EnamelFrame shape="hall" colour={colour} opens={[name, 0.42, 0.8]}>
          <mesh position={[0, 0, -0.14]} material={backcloth()} receiveShadow><planeGeometry args={[3, 3.4]} /></mesh>
        </EnamelFrame>
      </Arrival>
    </InSlot>
  );
}

const storyLook = [["cobalt", "dawn"], ["garden", "noon"], ["marigold", "dusk"], ["ruby", "night"]];

/** Ring of jewelled frames that turns as the page scrolls or is swiped. */
function StoryCarousel() {
  const { width, height } = useHomeView();
  const portrait = width < height * 0.8;
  const frames = useRef([]);
  const items = story.milestones;
  const scale = portrait ? Math.min((width * 0.7) / 3, (height * 0.42) / 4) : Math.min((height * 0.49) / 4, (width * 0.3) / 3);
  const reach = portrait ? width * 0.72 : Math.min(width * 0.34, 4.2);

  const animate = (track, time) => {
    const { p } = cue("story");
    const position = storyPosition(p, items.length);
    const come = settle(track.enter * 0.6 + between(p, 0, 0.1) * 0.4, 0.15, 1, 0.5);
    const go = track.exit;
    frames.current.forEach((frame, i) => {
      const d = i - position;
      /* The whole ring makes one extra turn as it gathers itself. */
      const angle = d * 1.06 + (1 - come) * (3.2 + i * 0.5);
      const front = Math.max(0, Math.cos(angle));
      frame.position.set(
        Math.sin(angle) * reach * (0.35 + come * 0.65),
        height * 0.1 + (1 - come) * -2 + Math.sin(time * 0.8 + i * 1.4) * 0.045 + go * go * 1.2,
        front * 1.15 - 0.35 + Math.max(0, 1 - Math.abs(d)) * 0.25,
      );
      frame.rotation.set(pointer.y * 0.06, angle * 0.62 + pointer.x * 0.14 + Math.sin(time * 0.5 + i) * 0.03, Math.sin(angle) * -0.06);
      const size = scale * (0.42 + front * 0.58) * between(Math.cos(angle), -0.75, -0.3);
      frame.scale.setScalar(Math.max(0.0001, size));
    });
  };

  return (
    <InTrack name="story" onFrame={animate}>
      {items.map((item, i) => {
        const [colour, hour] = storyLook[i % storyLook.length];
        const lit = () => between(1 - Math.abs(storyPosition(cue("story").p, items.length) - i), 0.05, 0.9) * 0.75 + 0.25;
        return (
          <group key={item.id} ref={(node) => { if (node) frames.current[i] = node; }}>
            <EnamelFrame colour={colour}><Casket /><GardenView y={0.05} hour={hour} photo={item.image} reveal={lit} /></EnamelFrame>
            <FlowerSpray cueName="story" from={0.02} to={0.16} mirror={i % 2 ? -1 : 1} />
          </group>
        );
      })}
    </InTrack>
  );
}

const manners = ["drop", "swing", "spin", "beat", "march", "rise", "bloom"];

/** Panel sized to its slot, so page text always fits inside its border. */
function SlotPanel({ name, cueName, shapes, axis, ...props }) {
  const portrait = useThree((state) => state.size.width < 768);
  const [width, height] = portrait ? shapes.tall : shapes.broad;
  return (
    <InSlot name={name} width={width + 0.12} height={height + 0.12}>
      <FoldingPanel cueName={cueName} width={width} height={height} axis={portrait ? "y" : axis} {...props} />
    </InSlot>
  );
}

export default function PaperScene({ wait }) {
  use(titleFont());
  const group = useRef(null);
  useFrame(() => { group.current.visible = here(); }, -2);
  return (
    <group ref={group}>
      <PaperWall />
      <CornerMandalas />
      <Later wait={wait}>
        <InSlot key="emblem" name="emblem" width={2} height={2}><Emblem cueName="emblem" /></InSlot>
        <InSlot key="date" name="date" width={4.6} height={2.8}><HangingWindow cueName="date" /></InSlot>
        {arches.map((colour, i) => (
          <InSlot key={colour} name={`arch-${i}`} width={1.6} height={2.24}><HangingArch colour={colour} label={units[i]} index={i} /></InSlot>
        ))}
        <InvitationCard key="card" />
        <Portrait key="groom" who="groom" colour="marigold" side={-1} />
        <Portrait key="bride" who="bride" colour="cobalt" side={1} />
        <FamilyWindow key="fb" side="bride" colour="garden" />
        <FamilyWindow key="fg" side="groom" colour="peacock" />
        <StoryCarousel key="story" />
        <PeacockLamp key="lamp" track="events" />
        {events.items.map((event, i) => (
          <group key={event.id}>
            <InSlot name={`scroll-${i}`} width={SCROLL.width} height={SCROLL.height}><VelvetScroll cueName={`event-${i}`} side={i % 2 ? 1 : -1} arrival={manners[i % manners.length]} /></InSlot>
            <InSlot name={`motif-${i}`} width={2.6} height={2.6}><Ceremony motif={event.motif} cueName={`event-${i}`} /></InSlot>
          </group>
        ))}
        <SlotPanel key="venue" name="venue" cueName="venue" axis="x" shapes={{ broad: [9.6, 4.5], tall: [3.6, 7.2] }} />
        <InSlot key="map" name="map" width={2.8} height={2.8}><VenueMap cueName="venue" /></InSlot>
        <SlotPanel key="rsvp" name="rsvp" cueName="rsvp" axis="y" shapes={{ broad: [4.8, 5], tall: [3.6, 6.9] }} whole />
        <InSlot key="emblem-end" name="emblem-end" width={2} height={2}><Emblem cueName="emblem-end" /></InSlot>
      </Later>
    </group>
  );
}
