# **App Name**: AgriGigs Platform

## Core Features:

- Landing Page: Display marketing content to attract farmers, NGOs, and buyers, showcasing the value proposition of the platform.
- Farmer Mobile App: Provide farmers with a mobile interface to view available micro-gigs, submit proofs, track rewards, and manage their profile.
- Farmer Web Dashboard: Offer a web-based dashboard for farmers to access a timeline of micro-gigs, sensor data summaries, map of verified actions, points balance, and a 'Submit Evidence' modal.
- Micro-Gig Creation and Verification Flow: Orchestrate the process of creating micro-gigs, scheduling them, submitting proofs, automated verification using AI and sensors, community verification fallback, and reward issuance.
- IoT Ingestion Microservice: Collect and validate IoT sensor data (water flow, soil moisture, valve state) through a REST endpoint, store raw events, and emit verification events for further processing.
- Verification Engine: Leverage an AI-powered verification engine that uses various tools to evaluate submitted proofs, including image forensics, machine learning models for crop-stage and lesion detection, cross-checking telemetry data, and assigning a confidence score.
- Rewards Token Economy Microservice: Provide an off-chain microservice for accounting of GreenToken and points, points awarding/burning and marketplace redemption. For verified micro-gigs, generate an ERC-20 like token 'GreenToken'.

## Style Guidelines:

- Primary color: Earthy green (#8FBC8F) for nature and sustainability.
- Background color: Light beige (#F5F5DC) provides a neutral backdrop.
- Accent color: Golden yellow (#FFD700) to highlight rewards and CTAs.
- Body and headline font: 'PT Sans', a humanist sans-serif offering a blend of modernity and approachability for easy readability.
- Code font: 'Source Code Pro' for displaying code snippets related to IoT sensor data.
- Use custom icons related to farming, sustainability, and technology.
- Employ a clean, responsive layout to ensure usability across devices.
- Incorporate subtle animations to provide feedback and enhance the user experience.