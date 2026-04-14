"""
State Manager
Manages application state on the backend
Mirrors StateService functionality for backend state management
"""
from typing import Dict, Any
from datetime import datetime


class StateManager:
    """Backend state management"""

    def __init__(self):
        self._state = {
            "agentCore": {},
            "voice": {},
            "presentation": {},
            "errors": []
        }

    def get_state(self) -> Dict[str, Any]:
        """Get current state (returns copy)"""
        import copy
        return copy.deepcopy(self._state)

    def update_state(self, updates: Dict[str, Any]):
        """Update state immutably"""
        # Create new state object with updates merged
        new_state = {
            **self._state,
            **updates,
            # Deep merge nested objects (enforce agentCore key casing)
            "agentCore": {**self._state.get("agentCore", {}), **updates.get("agentCore", {})},
            "voice": {**self._state.get("voice", {}), **updates.get("voice", {})},
            "presentation": {**self._state.get("presentation", {}), **updates.get("presentation", {})},
            "errors": updates.get("errors", self._state.get("errors", []))
        }

        self._state = new_state
        return new_state
