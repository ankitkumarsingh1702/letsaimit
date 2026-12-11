# Wipro — request/response contract bus

Use a two-endpoint SOA exchange. This represents the supplied Service-Oriented Architecture skill; it must not imply a named implementation, customer, platform, or delivery outcome.

- Place equal endpoint housings at `(56,104,80,48)` and `(216,104,80,48)`, radius 8. Give each two visible circular ports, centered at `x+24` and `x+56`, `y+32`, radius 4. These are interface sockets, not status lights.
- Place the horizontal bus at `(56,176,240,64)`, radius 8. Join each endpoint to the bus with paired vertical connectors at x80/x112 and x240/x272, from y152 to y176. No diagonal wires or crossing lines.
- Inside the bus, draw two distinct horizontal paths: `(80,192)→(272,192)` and `(272,224)→(80,224)`. Put a right-pointing chevron at x248 on the upper path and a left-pointing chevron at x104 on the lower path; each spans 8 units vertically. Opposite directions communicate request/response.
- Interrupt both paths with a shared contract gate at `(168,184,24,48)`. Use matching inset sockets where paths enter/exit; retain visible continuity through the gate.

Use blue faces #75A5EC and #3D6FC4, with #27528E outlines/depth. Extrude housings exactly `(6,6)`; maximum extent is x302/y246, clear of the notch. Exterior/connectors: 2.4; inner divisions: 1.6. Keep the logo band empty. No white planes, text, logos, metrics, decorative documents, or gradients on faces.
