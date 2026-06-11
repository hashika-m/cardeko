# DriveWise AI

An AI-powered car buying assistant that helps confused buyers confidently choose and shortlist the right vehicle through conversational guidance.

## Tech Stack

- **Frontend:** React, Tailwind CSS, Framer Motion, React Router, Context API
- **Backend:** Node.js, Express.js
- **Data:** Static JSON (55+ Indian market vehicles)

## Getting Started

### Prerequisites

- Node.js 18+

### Backend

```bash
cd backend
npm install
npm run dev
```

API runs at `http://localhost:5000`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:3000`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/recommendations` | Generate ranked vehicle recommendations |
| POST | `/api/explain` | Explain why a vehicle was recommended |
| POST | `/api/compare` | Compare 2-3 vehicles side by side |
| POST | `/api/why-not` | Explain why a vehicle ranked lower |
| POST | `/api/follow-up` | Answer follow-up questions |

## Application Flow

1. **Landing Page** — Premium hero with CTA
2. **AI Chat** — Guided conversational questionnaire (12 questions)
3. **Profile Generation** — Structured customer profile via Context API
4. **Recommendations** — Backend scoring engine ranks all vehicles
5. **Dashboard** — Profile card + ranked recommendations
6. **Dream Garage** — Shortlist and compare favourites
7. **AI Assistant** — Follow-up questions post-recommendation

## Scoring Weights

| Factor | Weight |
|--------|--------|
| Budget Match | 25% |
| Fuel Match | 15% |
| Family Suitability | 15% |
| Safety | 15% |
| Mileage | 10% |
| Maintenance | 10% |
| Features | 5% |
| Usage Pattern | 5% |

## Questions:
1. What Did You Build and Why?
I built an AI-assisted web application that helps users select cars based on their requirements and preferences.
In this project, the user and AI engage in a natural conversation. Based on the conversation, the AI understands the user's needs and expectations and sends the collected information to the backend.
The backend analyzes the user profile against the vehicle dataset using recommendation logic and returns the top-ranked vehicles to the frontend.
Users can then:
Explore recommendations
Ask questions about specific vehicles
Understand recommendation reasons
Compare shortlisted vehicles
Build confidence through guided exploration
If users are uncertain about their choices, the AI assistant continues helping them by providing explanations and recommendation insights.

Ultimately, users can shortlist their dream car with greater confidence.

This directly achieves the project goal:

Helping users move from "I don't know what to buy" to "I'm confident about my shortlist."

2. What Did You Deliberately Cut?

Due to time constraints, several advanced features were intentionally excluded:

Real automotive APIs
Live pricing updates
Dealer integrations
Authentication and user accounts
Database integration
Advanced AI personalization
Real-time vehicle inventory

The focus was on validating the core recommendation experience.

3. What’s Your Tech Stack and Why Did You Pick It?

I chose a MERN-style architecture consisting of:

React
JavaScript
Node.js
Express.js
Static JSON Dataset

React enables a reusable and scalable frontend architecture.

Node.js and Express allow the implementation of recommendation APIs and business logic efficiently.

For the MVP, a static JSON dataset was used to simplify development and focus on the recommendation engine.

In future versions, MongoDB can be introduced for scalable data storage and management.

4. What Did You Delegate To AI Tools vs. Do Manually?

Without AI tools, developing this application would have required significantly more time, especially for UI implementation, debugging, and architecture planning.

AI tools helped accelerate development by:

Generating boilerplate code
Creating reusable components
Improving UI design
Identifying and fixing bugs
Suggesting architectural improvements

Manual effort was focused on:

Product idea
User experience design
Recommendation logic
Project architecture decisions
Feature prioritization

AI acted as an accelerator while the product direction and implementation decisions remained developer-driven.

5. Where Did The Tools Help Most?
Cursor

Cursor helped:

Generate project structure
Create components
Implement UI layouts
Speed up feature development
ChatGPT

ChatGPT helped:

Debug errors
Refine architecture
Generate PRDs
Improve prompts
Suggest feature ideas
Claude

Claude helped:

Produce detailed implementation plans
Improve UI descriptions
Enhance project specifications

Together, these tools significantly reduced development time.

6. Where Did The Tools Get In The Way?

Occasionally:

Generated code required cleanup
Some UI implementations needed refinement
Certain recommendations were overly generic
Debugging generated code still required developer intervention

AI accelerated development but did not eliminate the need for technical validation.

7. If You Had Another 4 Hours, What Would You Add?

I would focus on:

## Backend Enhancements
Database integration using MongoDB
Improved recommendation logic
Dynamic vehicle management
## AI Improvements
More human-like sales conversations
Better contextual understanding
Personalized recommendation explanations
## UI Enhancements
More attractive showroom experience
Interactive vehicle displays
Animated showroom environment
Virtual salesperson character
Comparison Improvements
Dynamic comparison logic
Better visualizations
More detailed vehicle insights
## User Experience
Guided buying journey
Richer recommendation explanations
Improved confidence scoring