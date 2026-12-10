import type { ServicePageData } from "@/lib/servicePages.data";

// Phone below is the site.ts placeholder; replace both together.
const weldingServices: ServicePageData[] = [
  {
    slug: "farm-equipment-welding",
    title: "Farm Equipment Welding",
    h1: "Farm Equipment Welding in Hanford, CA",
    metaTitle: "Farm Equipment Welding Hanford CA | On-Site Ag Repair | Hanford Welding Pros",
    metaDescription:
      "On-site farm equipment welding in Hanford and Kings County. Cracked frames, hitch points, buckets, tillage tools, hardfacing. Licensed C-60. Call (559) 555-0100.",
    summary:
      "Tractors, harvesters, tillage tools and feed equipment are welded where they sit, in the field, the yard or the dairy lane. We repair cracked frames and mounts, rebuild worn wear surfaces, and tell you plainly when a part is past saving.",
    bullets: [
      "Cracked frames, toolbars, hitch points and three-point mounts on tractors and implements",
      "Harvester and header repair — cotton, tomato, forage and nut equipment",
      "Loader buckets, cutting edges and bucket teeth; hardfacing on wear surfaces",
      "Dairy and feed equipment — mixer wagons, scrapers, stanchions, lane gates",
      "Cast iron and high-strength steel repair with the correct preheat and filler",
      "Written quote before work starts, including the service call",
    ],
    faqs: [
      {
        q: "How much does farm equipment welding cost in Kings County?",
        a: "Most field repairs are billed hourly plus a service call. A simple crack or a broken bracket often totals $250–$600. Frame repairs on harvesters and heavy tillage tools, or hardfacing a set of wear parts, commonly run $600–$2,500 depending on prep time and material.",
      },
      {
        q: "Can you weld the machine without taking it apart?",
        a: "Often yes. We weld in position when the crack is reachable and nearby hoses, wiring, bearings and electronics can be shielded or disconnected. If a part needs to come off to be welded properly, we will say so before starting.",
      },
      {
        q: "Will the weld hold, or is it a temporary patch?",
        a: "A crack that is ground out, welded with the right filler and reinforced where the design was weak is a permanent repair in most steel. Cast iron and badly fatigued parts are different; some are a get-through-harvest fix and we tell you which before you pay for it.",
      },
    ],
    relatedServices: ["emergency-mobile-welding", "trailer-repair-welding", "irrigation-pipe-welding"],
    estimateRange: "$250 – $2,500",
    urgency: "standard",
  },
  {
    slug: "emergency-mobile-welding",
    title: "Emergency Mobile Welding",
    h1: "Emergency Mobile Welding in Hanford, CA",
    metaTitle: "Emergency Mobile Welding Hanford CA | Harvest Breakdowns | Hanford Welding Pros",
    metaDescription:
      "Equipment down in Kings County? Emergency mobile welding in Hanford, Lemoore and Corcoran. 30-minute callback, Mon–Sat 7am–8pm. Call (559) 555-0100.",
    summary:
      "When a machine goes down mid-harvest, the repair bill is the small number. We answer breakdown calls first, call back within 30 minutes during business hours, and send a self-powered rig to the field so the crew is not standing around waiting on a shop.",
    bullets: [
      "Breakdown calls answered first, with a callback in 30 minutes, Mon–Sat 7am–8pm",
      "Self-powered rig — engine-driven welder, torch, grinder and steel on board",
      "Field, orchard row, dairy lane or roadside: we weld where the machine stopped",
      "Get-you-running repairs, with a straight answer on what needs a permanent fix later",
      "Trailer and hitch failures on the road to the gin, the plant or the huller",
      "Price given over the phone as a range, confirmed in writing on site",
    ],
    faqs: [
      {
        q: "How fast can a welder get to my field?",
        a: "We call back within 30 minutes during business hours (Mon–Sat, 7am–8pm) and schedule the rig on that call. Drive time from Hanford is about 12 minutes to Lemoore, 20 to Corcoran and 35 to Kettleman City.",
      },
      {
        q: "Does emergency welding cost more?",
        a: "The hourly rate is the same during business hours. The total is driven by travel and how much prep the break needs. Most emergency field repairs land between $300 and $1,500. You get the range on the phone before the rig rolls.",
      },
      {
        q: "What should I tell you when I call?",
        a: "What the machine is, what broke, what it is made of if you know, and exactly where it is sitting, including the nearest road or field number. A photo of the break texted or emailed saves a second trip for materials.",
      },
    ],
    relatedServices: ["farm-equipment-welding", "trailer-repair-welding", "irrigation-pipe-welding"],
    estimateRange: "$300 – $1,500",
    urgency: "emergency",
  },
  {
    slug: "trailer-repair-welding",
    title: "Trailer & Hitch Repair",
    h1: "Trailer Repair Welding in Hanford, CA",
    metaTitle: "Trailer Repair Welding Hanford CA | Frames, Tongues & Hitches | Hanford Welding Pros",
    metaDescription:
      "Trailer and hitch welding in Hanford, CA. Cracked frames, tongues, couplers, ramps, spring hangers and fenders on stock, flatbed and utility trailers. Call (559) 555-0100.",
    summary:
      "Trailers fail at the tongue, the spring hangers and the crossmembers, usually under a load. We repair and reinforce frames, replace couplers and jacks, rebuild ramps and gates, and get stock, flatbed, cotton and utility trailers back to hauling.",
    bullets: [
      "Cracked frames, tongues and crossmembers repaired and gusseted",
      "Couplers, safety-chain mounts, jacks and pintle or gooseneck hitches replaced",
      "Spring hangers, equalizers and axle seats rewelded",
      "Ramps, tailgates, stock-trailer dividers and latches rebuilt",
      "Fenders, stake pockets, tie-down points and toolbox mounts added",
      "Receiver hitches and bumper pulls on pickups and service trucks",
    ],
    faqs: [
      {
        q: "How much does trailer welding cost in Hanford?",
        a: "Small repairs such as a spring hanger, a jack or a latch typically total $200–$450. A cracked tongue or frame rail with reinforcement runs $400–$1,200. Larger rebuilds are quoted in writing after we see the trailer.",
      },
      {
        q: "Can you fix my trailer where it is parked?",
        a: "Yes. Most trailer repairs are done in a yard, driveway or shop lot. A loaded trailer may need to be unloaded or blocked first; tell us what is on it when you call.",
      },
      {
        q: "Is a welded trailer frame safe to haul with?",
        a: "A frame crack that is ground out, fully welded and plated across the repair is normally stronger than the original section. We will not weld over a crack and send it down the road, and we will tell you if the frame is too far gone to repair.",
      },
    ],
    relatedServices: ["farm-equipment-welding", "emergency-mobile-welding", "custom-fabrication"],
    estimateRange: "$200 – $1,200",
    urgency: "standard",
  },
  {
    slug: "irrigation-pipe-welding",
    title: "Irrigation & Pipe Welding",
    h1: "Irrigation Pipe Welding in Hanford, CA",
    metaTitle: "Irrigation Pipe Welding Hanford CA | Mainline, Pump Stands & Risers | Hanford Welding Pros",
    metaDescription:
      "On-site irrigation welding in Kings County. Steel and aluminum mainline, pump stands, risers, standpipes and valve boxes repaired in the field. Call (559) 555-0100.",
    summary:
      "A split mainline or a cracked pump stand stops a set. We weld steel and aluminum irrigation pipe, pump discharge heads, risers and standpipes on site, and build manifolds, screens and stands to fit what is already in the ground.",
    bullets: [
      "Aluminum mainline and gated pipe — splits, dents, couplers and end caps",
      "Steel pump stands, discharge heads, column pipe and well casing repairs",
      "Risers, standpipes, valve boxes and filter-station manifolds",
      "Canal gates, weir boxes, trash racks and pump screens",
      "Pipe trailers and reel carts repaired or built",
      "Repairs scheduled around your irrigation set where possible",
    ],
    faqs: [
      {
        q: "Can aluminum irrigation pipe be welded in the field?",
        a: "Yes. Aluminum pipe is cleaned back to bright metal and welded with a spool gun or TIG off the rig. Thin, heavily corroded pipe may need a sleeve or a new section instead of a bead; we will show you which.",
      },
      {
        q: "How much does irrigation pipe welding cost?",
        a: "A handful of pipe repairs done in one visit usually totals $250–$600 including the service call. Pump stand and manifold work runs $500–$2,000 depending on size and how much has to be fabricated.",
      },
      {
        q: "Do I need to shut the system down?",
        a: "The section being welded has to be drained and depressurized. If you tell us your set schedule we will try to work in the window between sets so you lose as little water time as possible.",
      },
    ],
    relatedServices: ["farm-equipment-welding", "emergency-mobile-welding", "custom-fabrication"],
    estimateRange: "$250 – $2,000",
    urgency: "standard",
  },
  {
    slug: "gates-corrals-fencing",
    title: "Gates, Corrals & Pipe Fence",
    h1: "Gate & Corral Welding in Hanford, CA",
    metaTitle: "Gate & Corral Welding Hanford CA | Ranch Gates & Pipe Fence | Hanford Welding Pros",
    metaDescription:
      "Ranch gates, pipe corrals, loading chutes and steel fence welded on site in Hanford and Kings County. Repairs and new builds. Licensed C-60. Call (559) 555-0100.",
    summary:
      "Gates sag, hinges tear out and cattle find the weak panel. We repair and build ranch gates, pipe corrals, loading chutes and steel fence on your ground, for dairies, ranches, yards and rural homes across Kings County.",
    bullets: [
      "Ranch and driveway gates — new builds, sagging gate repair, hinge and latch replacement",
      "Pipe corrals, sorting pens, alleys and loading chutes",
      "Dairy lane gates, stanchion repair and free-stall hardware",
      "Continuous pipe and rod fence; posts set and welded on site",
      "Security gates and bollards for shops and equipment yards",
      "Handrails and equipment guards",
    ],
    faqs: [
      {
        q: "How much does a welded ranch gate cost?",
        a: "Repairing a sagging gate or a torn hinge usually totals $200–$450. A new 12- to 16-foot pipe gate built and hung on site typically runs $600–$1,400 depending on design and posts. Corrals and long fence runs are quoted by the foot after a site visit.",
      },
      {
        q: "Do you set the posts too?",
        a: "Yes. For new gates and fence we can set steel posts in concrete and return to hang and weld once it cures, or weld to existing posts if they are sound.",
      },
      {
        q: "Do you work on residential gates?",
        a: "Yes. Driveway gates, side-yard gates and steel fence repairs for homeowners in Hanford, Lemoore and Armona are regular work, quoted the same way as ranch jobs.",
      },
    ],
    relatedServices: ["custom-fabrication", "trailer-repair-welding", "farm-equipment-welding"],
    estimateRange: "$200 – $1,400",
    urgency: "standard",
  },
  {
    slug: "custom-fabrication",
    title: "Custom Fabrication",
    h1: "Custom Metal Fabrication in Hanford, CA",
    metaTitle: "Custom Fabrication Hanford CA | Brackets, Racks & Farm Builds | Hanford Welding Pros",
    metaDescription:
      "Custom steel and aluminum fabrication in Hanford, CA. Brackets, racks, guards, implement modifications, truck beds and one-off farm builds. Written quotes. Call (559) 555-0100.",
    summary:
      "When the part does not exist or the catalog version does not fit, we build it. Brackets, mounts, racks, guards and implement modifications are measured on your equipment, fabricated in steel or aluminum, and fitted on site.",
    bullets: [
      "Brackets, mounts, guards and shields built to fit your machine",
      "Implement modifications — toolbar extensions, added shanks, tank and pump mounts",
      "Truck and service-body work — headache racks, flatbeds, toolbox and tank mounts",
      "Shop and yard builds — racks, stands, work tables, pipe and tire storage",
      "Replacement parts fabricated when the original is discontinued or weeks out",
      "Steel, stainless and aluminum; material cost shown separately on the quote",
    ],
    faqs: [
      {
        q: "How is custom fabrication priced?",
        a: "By time and material. Small brackets and mounts commonly total $250–$700. Larger builds such as racks, flatbeds or implement modifications are quoted in writing with steel listed separately, typically $800–$4,000.",
      },
      {
        q: "Do I need a drawing?",
        a: "No. A sketch, a photo of where it goes and the measurements that matter are enough for most farm and shop builds. We measure on your equipment before cutting steel.",
      },
      {
        q: "How long does a fabrication job take?",
        a: "Small pieces are often built and fitted in one visit. Larger builds are scheduled after the quote is approved and usually finished within one to two weeks, depending on steel availability.",
      },
    ],
    relatedServices: ["gates-corrals-fencing", "trailer-repair-welding", "farm-equipment-welding"],
    estimateRange: "$250 – $4,000",
    urgency: "standard",
  },
];

export default weldingServices;
