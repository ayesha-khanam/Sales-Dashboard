const loader = document.getElementById("loader");
const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebarToggle");
const themeToggle = document.getElementById("themeToggle");
const notificationBtn = document.getElementById("notificationBtn");
const notificationMenu = document.getElementById("notificationMenu");
const orderFilter = document.getElementById("orderFilter");
const globalSearch = document.getElementById("globalSearch");
const statusFilter = document.getElementById("statusFilter");
const ordersBody = document.getElementById("ordersBody");
const conversionPulse = document.getElementById("conversionPulse");

const orders = [
  { id: "PS-1048", customer: "Maya Patel", date: "2026-05-03", amount: 4280, status: "Completed" },
  { id: "PS-1047", customer: "Daniel Morgan", date: "2026-05-02", amount: 1975, status: "Pending" },
  { id: "PS-1046", customer: "Nora Williams", date: "2026-05-02", amount: 8420, status: "Completed" },
  { id: "PS-1045", customer: "Omar Chen", date: "2026-05-01", amount: 1320, status: "Cancelled" },
  { id: "PS-1044", customer: "Sophia Lee", date: "2026-04-30", amount: 5630, status: "Completed" },
  { id: "PS-1043", customer: "Ethan Brooks", date: "2026-04-29", amount: 2490, status: "Pending" },
  { id: "PS-1042", customer: "Iris Campbell", date: "2026-04-28", amount: 7145, status: "Completed" },
  { id: "PS-1041", customer: "Arjun Rao", date: "2026-04-27", amount: 980, status: "Cancelled" }
];

let sortState = { key: "date", direction: "desc" };
let charts = [];

const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

window.addEventListener("load", () => {
  setTimeout(() => loader.classList.add("hidden"), 850);
  hydrateTheme();
  animateCounters();
  renderOrders();
  buildCharts();
  startDataSimulation();
});

sidebarToggle.addEventListener("click", () => {
  if (window.matchMedia("(max-width: 820px)").matches) {
    sidebar.classList.toggle("mobile-open");
    return;
  }

  sidebar.classList.toggle("collapsed");
  document.body.classList.toggle("sidebar-collapsed");
});

themeToggle.addEventListener("change", () => {
  document.body.classList.toggle("dark", themeToggle.checked);
  localStorage.setItem("pulse-theme", themeToggle.checked ? "dark" : "light");
  refreshCharts();
});

notificationBtn.addEventListener("click", (event) => {
  event.stopPropagation();
  notificationMenu.classList.toggle("open");
});

document.addEventListener("click", (event) => {
  if (!notificationMenu.contains(event.target)) {
    notificationMenu.classList.remove("open");
  }
});

[orderFilter, globalSearch, statusFilter].forEach((control) => {
  control.addEventListener("input", renderOrders);
  control.addEventListener("change", renderOrders);
});

document.querySelectorAll("th[data-sort]").forEach((heading) => {
  heading.addEventListener("click", () => {
    const key = heading.dataset.sort;
    sortState = {
      key,
      direction: sortState.key === key && sortState.direction === "asc" ? "desc" : "asc"
    };
    renderOrders();
  });
});

function hydrateTheme() {
  const savedTheme = localStorage.getItem("pulse-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const useDark = savedTheme ? savedTheme === "dark" : prefersDark;
  document.body.classList.toggle("dark", useDark);
  themeToggle.checked = useDark;
}

function animateCounters() {
  document.querySelectorAll(".counter").forEach((counter) => {
    const target = Number(counter.dataset.target);
    const isPlain = counter.classList.contains("plain");
    const duration = 1500;
    const startTime = performance.now();

    function tick(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(target * eased);
      counter.textContent = isPlain ? value.toLocaleString() : moneyFormatter.format(value);

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }

    requestAnimationFrame(tick);
  });
}

function renderOrders() {
  const tableTerm = orderFilter.value.toLowerCase();
  const globalTerm = globalSearch.value.toLowerCase();
  const selectedStatus = statusFilter.value;
  const combinedTerm = [tableTerm, globalTerm].filter(Boolean).join(" ");

  const visibleOrders = orders
    .filter((order) => selectedStatus === "all" || order.status === selectedStatus)
    .filter((order) => {
      const rowText = `${order.id} ${order.customer} ${order.date} ${order.amount} ${order.status}`.toLowerCase();
      return combinedTerm.split(" ").every((term) => rowText.includes(term));
    })
    .sort((a, b) => compareOrders(a, b));

  ordersBody.innerHTML = visibleOrders.map((order) => `
    <tr>
      <td>${order.id}</td>
      <td>${order.customer}</td>
      <td>${formatDate(order.date)}</td>
      <td>${moneyFormatter.format(order.amount)}</td>
      <td><span class="status ${order.status}">${order.status}</span></td>
    </tr>
  `).join("");
}

function compareOrders(a, b) {
  const direction = sortState.direction === "asc" ? 1 : -1;
  const key = sortState.key;

  if (key === "amount") {
    return (a.amount - b.amount) * direction;
  }

  if (key === "date") {
    return (new Date(a.date) - new Date(b.date)) * direction;
  }

  return String(a[key]).localeCompare(String(b[key])) * direction;
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(dateString));
}

function chartTextColor() {
  return getComputedStyle(document.body).getPropertyValue("--muted").trim();
}

function chartGridColor() {
  return getComputedStyle(document.body).getPropertyValue("--line").trim();
}

function buildCharts() {
  Chart.defaults.font.family = "Inter, system-ui, sans-serif";
  Chart.defaults.color = chartTextColor();

  const lineContext = document.getElementById("salesLineChart");
  const lineGradient = lineContext.getContext("2d").createLinearGradient(0, 0, 0, 420);
  lineGradient.addColorStop(0, "rgba(14, 165, 164, 0.42)");
  lineGradient.addColorStop(1, "rgba(14, 165, 164, 0)");

  charts = [
    new Chart(lineContext, {
      type: "line",
      data: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        datasets: [{
          label: "Sales",
          data: [18400, 22400, 19850, 28100, 31700, 35400, 38900],
          borderColor: "#0ea5a4",
          backgroundColor: lineGradient,
          fill: true,
          tension: 0.42,
          pointRadius: 5,
          pointHoverRadius: 8,
          pointBackgroundColor: "#ffffff",
          pointBorderColor: "#0ea5a4",
          pointBorderWidth: 3
        }]
      },
      options: baseChartOptions("currency")
    }),
    new Chart(document.getElementById("revenueBarChart"), {
      type: "bar",
      data: {
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
        datasets: [{
          label: "Revenue",
          data: [42000, 51000, 48000, 69000, 76000, 84290],
          backgroundColor: ["#0ea5a4", "#6366f1", "#f59e0b", "#22c55e", "#2563eb", "#f97316"],
          borderRadius: 14
        }]
      },
      options: baseChartOptions("currency")
    }),
    new Chart(document.getElementById("categoryPieChart"), {
      type: "doughnut",
      data: {
        labels: ["Software", "Hardware", "Services", "Training"],
        datasets: [{
          data: [42, 24, 21, 13],
          backgroundColor: ["#0ea5a4", "#6366f1", "#f59e0b", "#22c55e"],
          borderColor: "transparent",
          hoverOffset: 12
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "68%",
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              usePointStyle: true,
              padding: 18
            }
          }
        }
      }
    })
  ];
}

function baseChartOptions(valueType) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: "index"
    },
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context) => valueType === "currency"
            ? `${context.dataset.label}: ${moneyFormatter.format(context.parsed.y)}`
            : `${context.dataset.label}: ${context.parsed.y}`
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        ticks: {
          color: chartTextColor()
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: chartGridColor()
        },
        ticks: {
          color: chartTextColor(),
          callback: (value) => moneyFormatter.format(value)
        }
      }
    }
  };
}

function refreshCharts() {
  charts.forEach((chart) => {
    Chart.defaults.color = chartTextColor();
    if (chart.options.scales) {
      chart.options.scales.x.ticks.color = chartTextColor();
      chart.options.scales.y.ticks.color = chartTextColor();
      chart.options.scales.y.grid.color = chartGridColor();
    }
    chart.update();
  });
}

function startDataSimulation() {
  setInterval(() => {
    const pulse = (7 + Math.random() * 2.8).toFixed(1);
    conversionPulse.textContent = `${pulse}%`;

    const lineChart = charts[0];
    const latest = lineChart.data.datasets[0].data.at(-1);
    const nextValue = Math.max(18000, latest + Math.round((Math.random() - 0.35) * 4200));
    lineChart.data.datasets[0].data.push(nextValue);
    lineChart.data.datasets[0].data.shift();
    lineChart.update();

    if (Math.random() > 0.45) {
      addSimulatedOrder();
      renderOrders();
    }
  }, 5000);
}

function addSimulatedOrder() {
  const names = ["Liam Rivera", "Grace Hall", "Zara Khan", "Noah Reed", "Ava Foster"];
  const statuses = ["Completed", "Pending", "Cancelled"];
  const nextNumber = Number(orders[0].id.split("-")[1]) + 1;

  orders.unshift({
    id: `PS-${nextNumber}`,
    customer: names[Math.floor(Math.random() * names.length)],
    date: new Date().toISOString().slice(0, 10),
    amount: Math.floor(900 + Math.random() * 8200),
    status: statuses[Math.floor(Math.random() * statuses.length)]
  });

  if (orders.length > 12) {
    orders.pop();
  }
}
