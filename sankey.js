<!DOCTYPE html>
<html lang="de">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Interaktives Netzwerk mit Sankey Tooltip</title>
    <script src="https://d3js.org/d3.v6.min.js"></script>
    <script src="https://unpkg.com/d3-sankey@0.12.3/dist/d3-sankey.min.js"></script>
    <style>
        body { font-family: Arial, sans-serif; }
        .link { stroke: #aaa; stroke-width: 2px; cursor: pointer; }
        .node circle { fill: #4CAF50; stroke: #333; stroke-width: 2px; }
        .tooltip {
            position: absolute;
            background: white;
            border: 1px solid #ddd;
            padding: 10px;
            display: none;
            box-shadow: 2px 2px 5px rgba(0,0,0,0.2);
        }
    </style>
</head>
<body>

<h2>Interaktives Netzwerk mit Sankey Tooltip</h2>
<svg width="800" height="500"></svg>
<div id="tooltip" class="tooltip"></div>

<script>
    const svg = d3.select("svg"),
          width = +svg.attr("width"),
          height = +svg.attr("height");

    // Dummy Netzwerk-Daten
    const graph = {
        nodes: [
            { id: "A", group: 1 },
            { id: "B", group: 1 },
            { id: "C", group: 2 },
            { id: "D", group: 2 }
        ],
        links: [
            { source: "A", target: "B", value: 1 },
            { source: "B", target: "C", value: 1 },
            { source: "C", target: "D", value: 1 }
        ]
    };

    // Simulation für das Netzwerk
    const simulation = d3.forceSimulation(graph.nodes)
        .force("link", d3.forceLink(graph.links).id(d => d.id).distance(100))
        .force("charge", d3.forceManyBody().strength(-200))
        .force("center", d3.forceCenter(width / 2, height / 2));

    const link = svg.append("g")
        .selectAll("line")
        .data(graph.links)
        .enter().append("line")
        .attr("class", "link")
        .on("click", function(event, d) {
            d3.select("#tooltip").style("display", "block")
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY + 10) + "px");

            loadSankeyData(d.source.id, d.target.id);
        });

    const node = svg.append("g")
        .selectAll("g")
        .data(graph.nodes)
        .enter().append("g")
        .call(d3.drag()
            .on("start", dragstarted)
            .on("drag", dragged)
            .on("end", dragended));

    node.append("circle")
        .attr("r", 10);

    node.append("text")
        .attr("dy", -15)
        .attr("text-anchor", "middle")
        .text(d => d.id);

    simulation.on("tick", () => {
        link.attr("x1", d => d.source.x)
            .attr("y1", d => d.source.y)
            .attr("x2", d => d.target.x)
            .attr("y2", d => d.target.y);

        node.attr("transform", d => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event, d) {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
    }

    function dragged(event, d) {
        d.fx = event.x;
        d.fy = event.y;
    }

    function dragended(event, d) {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
    }

    // 🟠 AJAX-Call für Sankey-Daten (Hier Dummy-Daten)
    function loadSankeyData(source, target) {
        // Simulierte API-Antwort (Hier würde dein Backend antworten)
        const sankeyData = {
            nodes: [{ name: source }, { name: target }, { name: "J45" }, { name: "E11" }],
            links: [
                { source: 0, target: 2, value: 2 },
                { source: 0, target: 3, value: 1 },
                { source: 1, target: 2, value: 1 },
                { source: 1, target: 3, value: 3 }
            ]
        };

        renderSankey(sankeyData);
    }

    // 🟢 Sankey-Diagramm zeichnen
    function renderSankey(sankeyData) {
        const tooltip = d3.select("#tooltip").html("<strong>Sankey Diagramm</strong><br>");

        const sankeySvg = tooltip.append("svg")
            .attr("width", 300)
            .attr("height", 200);

        const sankey = d3.sankey()
            .nodeWidth(20)
            .nodePadding(10)
            .size([300, 200]);

        const { nodes, links } = sankey(sankeyData);

        const link = sankeySvg.append("g")
            .selectAll(".sankey-link")
            .data(links)
            .enter().append("path")
            .attr("class", "sankey-link")
            .attr("d", d3.sankeyLinkHorizontal())
            .attr("stroke-width", d => d.value)
            .attr("stroke", "#999");

        const node = sankeySvg.append("g")
            .selectAll(".sankey-node")
            .data(nodes)
            .enter().append("g");

        node.append("rect")
            .attr("x", d => d.x0)
            .attr("y", d => d.y0)
            .attr("height", d => d.y1 - d.y0)
            .attr("width", d => d.x1 - d.x0)
            .attr("fill", "#4CAF50");

        node.append("text")
            .attr("x", d => (d.x0 + d.x1) / 2)
            .attr("y", d => (d.y0 + d.y1) / 2)
            .attr("dy", "0.35em")
            .text(d => d.name);
    }

    // Schließt Tooltip, wenn man woanders klickt
    d3.select("body").on("click", function(event) {
        if (!event.target.closest("#tooltip") && !event.target.closest(".link")) {
            d3.select("#tooltip").style("display", "none");
        }
    });

</script>

</body>
</html>
