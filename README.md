# Iptables UI

A web interface for managing Linux `iptables` firewall rules.

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm
- Linux system with iptables
- Docker (optional, for containerized usage)

### Installation

1. Clone the repository:
   ```sh
   git clone https://github.com/yourusername/iptables-ui.git
   cd iptables-ui
   ```
2. Install dependencies:
   ```sh
   npm install
   ```

### Running Locally

```sh
npm run dev
```

> **Note:** You should only use this option if you're on a linux machine with iptables command installed. See the Docker method below for running on Windows or MacOS using Docker.

Visit [http://localhost:3000](http://localhost:3000) in your browser.

### Docker Usage

Build and run with Docker:

```sh
npm run docker:build
npm run docker:serve
```

> **Note:** The container must run with `--privileged` to access iptables.

## Development

- Jest - Run the tests using `npm run test`
