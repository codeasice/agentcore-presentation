"""Create a Memory resource with a semantic LTM strategy."""
import sys
from bedrock_agentcore_starter_toolkit.operations.memory.manager import MemoryManager
from bedrock_agentcore_starter_toolkit.operations.memory.models.strategies import SemanticStrategy

REGION = "us-east-1"

def main():
    mgr = MemoryManager(region_name=REGION)

    print("Creating memory resource (this takes 1-3 minutes)...")
    memory = mgr.get_or_create_memory(
        name="MyAgentMemory",
        description="Short-term + long-term memory for demo agent",
        strategies=[
            SemanticStrategy(
                name="Facts",
                namespaces=["/strategies/{memoryStrategyId}/actors/{actorId}/"],
            )
        ],
    )

    memory_id = memory.get("id")
    print(f"\nMemory ID:  {memory_id}")
    print(f"Memory ARN: {memory.get('arn', 'N/A')}")
    print(f"\nSet this in your agent environment:")
    print(f"  MEMORY_ID={memory_id}")
    print(f"\nAnd update .bedrock_agentcore.yaml:")
    print(f"  memory.memory_id: {memory_id}")


if __name__ == "__main__":
    main()
