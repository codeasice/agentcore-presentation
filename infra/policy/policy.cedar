// Multi-user policy: Each user can only control their own robot.
//
// NOTE: AgentCore requires one statement per policy object.
// The _setup_helper.py script splits on "// --- name ---" delimiters
// and replaces {{GATEWAY_ARN}} with the real gateway ARN.

// --- simple_actions ---
// Simple actions are always scoped to the caller (user_id injected by agent tools).
permit(
  principal is AgentCore::OAuthUser,
  action in [AgentCore::Action::"gesture", AgentCore::Action::"powerup", AgentCore::Action::"idle", AgentCore::Action::"say"],
  resource == AgentCore::Gateway::"{{GATEWAY_ARN}}"
);

// --- move_own_robot ---
// Movement requires the tool's user_id to match the caller's identity.
permit(
  principal is AgentCore::OAuthUser,
  action == AgentCore::Action::"move",
  resource == AgentCore::Gateway::"{{GATEWAY_ARN}}"
) when {
  context.toolInput.user_id == principal.userId
};

// --- presenter_only_code ---
// Code execution is restricted to the presenter's identity.
permit(
  principal is AgentCore::OAuthUser,
  action == AgentCore::Action::"code_interpreter",
  resource == AgentCore::Gateway::"{{GATEWAY_ARN}}"
) when {
  principal.userId == "b4c8b428-b0b1-70fc-97f3-59330f0166dd"
};
