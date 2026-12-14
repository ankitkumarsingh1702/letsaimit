# Live logo containment follow-up

The initial Results release was public v44, commit0ae03f94bf4393d591dfffbf1d8cce6d38d07e01. Actual live light/dark screenshots revealed that the square Pebl logo acquired an intrinsic50px height in a44px-tall logo well. There was no text collision, but the icon extended13px below its well.

The follow-up uses a definite30px image box on desktop and26px on phones, preserving object-fit:contain and authentic image colors. This removes percentage-height ambiguity in the grid. Only Results logo sizing changes; all text, card layout and the restored Services section stay identical. Final publication and screenshot evidence are recorded in the React export.
