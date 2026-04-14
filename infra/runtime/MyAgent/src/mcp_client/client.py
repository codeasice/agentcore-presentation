import os
from mcp.client.streamable_http import streamablehttp_client
from strands.tools.mcp.mcp_client import MCPClient

def get_streamable_http_mcp_client() -> MCPClient:
    """Returns an MCP Client compatible with Strands.

    Set MCP_ENDPOINT env var to point to your MCP Gateway endpoint.
    """
    endpoint = os.environ["MCP_ENDPOINT"]
    return MCPClient(lambda: streamablehttp_client(endpoint))