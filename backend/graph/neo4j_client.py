"""
AISCAPE Neo4j Client
Handles all graph database operations
"""

import os
from typing import Optional
from neo4j import GraphDatabase
from dotenv import load_dotenv

load_dotenv()


class GraphClient:
    def __init__(self):
        uri = os.getenv("NEO4J_URI", "bolt://localhost:7687")
        user = os.getenv("NEO4J_USER", "neo4j")
        password = os.getenv("NEO4J_PASSWORD", "password")
        self.driver = GraphDatabase.driver(uri, auth=(user, password))

    def close(self):
        self.driver.close()

    def seed(self, nodes: list, relationships: list) -> dict:
        with self.driver.session() as session:
            for node in nodes:
                session.run(
                    """
                    MERGE (n {id: $id})
                    SET n.label = $label,
                        n.type = $type,
                        n.description = $description,
                        n.tier = $tier
                    """,
                    id=node["id"], label=node["label"], type=node["type"],
                    description=node["description"], tier=node.get("tier", 0)
                )
            for rel in relationships:
                session.run(
                    f"""
                    MATCH (a {{id: $from_id}}), (b {{id: $to_id}})
                    MERGE (a)-[r:{rel['type']}]->(b)
                    SET r.label = $label
                    """,
                    from_id=rel["from"], to_id=rel["to"], label=rel.get("label", "")
                )
        return {"nodes": len(nodes), "relationships": len(relationships)}

    def get_all_nodes(self) -> list:
        with self.driver.session() as session:
            result = session.run("MATCH (n) RETURN n")
            return [dict(record["n"]) for record in result]

    def search_nodes(self, query: str) -> list:
        with self.driver.session() as session:
            result = session.run(
                """
                MATCH (n)
                WHERE toLower(n.label) CONTAINS toLower($query)
                   OR toLower(n.description) CONTAINS toLower($query)
                RETURN n LIMIT 10
                """,
                query=query
            )
            return [dict(record["n"]) for record in result]

    def find_nodes_by_keywords(self, keywords: list) -> list:
        """Find nodes matching any keyword - one query per keyword for safety."""
        found = {}
        with self.driver.session() as session:
            for kw in keywords:
                try:
                    result = session.run(
                        """
                        MATCH (n)
                        WHERE toLower(n.label) CONTAINS toLower($kw)
                           OR toLower(n.id) CONTAINS toLower($kw)
                           OR toLower(n.description) CONTAINS toLower($kw)
                        RETURN n LIMIT 5
                        """,
                        kw=kw
                    )
                    for record in result:
                        node = dict(record["n"])
                        found[node["id"]] = node
                except Exception as e:
                    print(f"Keyword search error for '{kw}': {e}")
        return list(found.values())

    def get_connected_nodes(self, node_id: str) -> dict:
        """Get a node and its immediate neighbors (1 hop)."""
        nodes = {}
        edges = []
        seen_edges = set()
        with self.driver.session() as session:
            try:
                result = session.run(
                    """
                    MATCH (start {id: $node_id})-[r]-(connected)
                    RETURN start, r, connected
                    """,
                    node_id=node_id
                )
                for record in result:
                    start = dict(record["start"])
                    connected = dict(record["connected"])
                    rel = record["r"]
                    for n in [start, connected]:
                        if n["id"] not in nodes:
                            nodes[n["id"]] = {
                                "id": n["id"],
                                "data": {
                                    "label": n.get("label", n["id"]),
                                    "type": n.get("type", "Unknown"),
                                    "description": n.get("description", ""),
                                    "tier": n.get("tier", 0),
                                }
                            }
                    edge_id = f"{rel.start_node['id']}-{rel.end_node['id']}-{rel.type}"
                    if edge_id not in seen_edges:
                        seen_edges.add(edge_id)
                        edges.append({
                            "id": edge_id,
                            "source": rel.start_node["id"],
                            "target": rel.end_node["id"],
                            "label": rel.get("label", ""),
                            "type": rel.type
                        })
            except Exception as e:
                print(f"get_connected_nodes error for {node_id}: {e}")
        return {"nodes": list(nodes.values()), "edges": edges}

    def get_path_between_nodes(self, from_id: str, to_id: str) -> dict:
        with self.driver.session() as session:
            result = session.run(
                "MATCH path = shortestPath((a {id: $from_id})-[*]-(b {id: $to_id})) RETURN path",
                from_id=from_id, to_id=to_id
            )
            record = result.single()
            if not record:
                return {"nodes": [], "edges": []}
            path = record["path"]
            nodes = [{"id": n["id"], "data": {"label": n["label"], "type": n["type"], "tier": n.get("tier", 0)}} for n in path.nodes]
            edges = [{"id": f"{r.start_node['id']}-{r.end_node['id']}", "source": r.start_node["id"], "target": r.end_node["id"], "label": r.get("label", "")} for r in path.relationships]
            return {"nodes": nodes, "edges": edges}


_client: Optional[GraphClient] = None

def get_graph_client() -> GraphClient:
    global _client
    if _client is None:
        _client = GraphClient()
    return _client