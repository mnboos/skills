---
name: freecad-mcp
description: Design, measure, edit and visually verify parametric FreeCAD parts for 3D printing by default. Use FreeCAD Python and screenshots in Docker with Xvfb for background work, or MCP for explicitly requested live sessions.
---

# Work in FreeCAD

Design parts with readily configurable dimensions. Expose meaningful sizes as named parameters (for example, spreadsheet cells, constraints, or custom properties), drive the geometry from them, and verify that changing a representative dimension updates the model. Avoid hard-coded, non-parametric final shapes when designing new parts.

## Design for 3D printing by default

Assume parts will be 3D printed unless the user specifies another manufacturing method. Use filament printing (FFF/FDM) as the working assumption when the process is unspecified. Apply these checks when designing new parts or adding features to an existing part.

- Choose a build orientation while modeling. Keep principal tensile loads in the layer plane where practical. Consider how bending, prying, and fastener loads could pull layers apart, especially at tabs, clips, bosses, and mounting ears. Add material, ribs, gussets, or generous root radii where they improve the load path.
- Reduce supports in that orientation. Favor self-supporting slopes, bed-facing chamfers, and short bridges. Consider vertical holes or teardrop roofs for horizontal holes where the required fit permits. If one orientation cannot satisfy both strength and printability, consider splitting the model into separately oriented parts when assembly is acceptable.
- Check the final solid in the intended print orientation for unsupported regions, thin features, bed contact, and any mating clearances. Use the printer, nozzle, material, and slicer settings when known. Preview layers if a slicer is available. State the recommended orientation and any significant support or strength tradeoffs with the result. [Prusa's modeling guide](https://help.prusa3d.com/article/modeling-with-3d-printing-in-mind_164135)

## Work in the background with Docker

Always use the latest available FreeCAD version in headless (Docker) mode, with a minimum version of 26.3. Verify the version inside the container before running a job; update or rebuild an older image rather than using an outdated installation.

Default to the isolated Docker workflow for new models and saved `.FCStd` projects. Run the full Linux FreeCAD GUI under Xvfb inside the container so macros can use view providers and the 3D view without bringing the user's FreeCAD window forward. Use [the Docker workflow](references/docker-xvfb.md) for setup, running macros, and verifying results. In Unsloth, load it with `read_skill` using `{"name":"freecad-mcp","resource":"references/docker-xvfb.md"}`.

For an existing project, use a saved file and stage a copy with any required linked files. Save edits to a separate output file by default. If the task depends on unsaved changes, ask the user to save a copy first. If Docker is unavailable, report the blocker and keep the task in background mode unless the user authorizes live MCP.

For background design or edit requests, save an editable `.FCStd` in the staged output directory unless the user specifies another deliverable. Reopen the saved copy, recompute and check the final feature. Deliver it and its linked files together outside temporary staging and report the location. For inspection alone, leave the source and model state unchanged.

## Work in the user's open FreeCAD session

Use these steps when the user asks to work in their open FreeCAD session.

**Existing model or continued task:** call `list_documents` with `{}`. Copy the returned name into `get_objects` with `{"doc_name":"<returned name>","include_screenshot":false}`. Match the label and type, then use the object's internal `Name`. Resolve ambiguous matches before editing.

**New design:** call `create_document` with e.g. `{"name":"PlateStudy"}`. Use the name in its reply for the first modeling call. On a retry, inspect the open documents and objects first so you can resume.

**If the tool is hidden:** in Unsloth call `mcp_tool_search` with the exact short name, e.g. `{"query":"get_objects","limit":1}`. Then call the returned FreeCAD tool using its registered name and schema. Repeat for the next missing tool. Searching the whole design prompt can return unrelated apps. `get_parts_list` searches an optional parts library. An empty library still allows all document and modeling operations.

### Create once, edit in place

For a new primitive, supply its dimensions in `obj_properties`. Example `create_object` arguments for a 40 × 20 × 6 mm plate:

```json
{"doc_name":"PlateStudy","obj_type":"Part::Box","obj_name":"Plate","obj_properties":{"Length":40,"Width":20,"Height":6},"include_screenshot":false}
```

To change its thickness to 8 mm, call `edit_object` with:

```json
{"doc_name":"PlateStudy","obj_name":"Plate","obj_properties":{"Height":8},"include_screenshot":false}
```

Substitute the actual returned name, e.g. `Plate001`. Repeating `create_object` makes a duplicate. Use `get_object` to inspect properties and read back the edit. If a sketch, expression, or upstream feature drives the dimension, edit that driver.

### Run Python inside the open document

Use the synchronous `execute_code` for live document reads, edits, recomputes, and saves. Put imports and the named document lookup in each call. Example measurement after the edit:

```json
{"code":"import FreeCAD as App\ndoc = App.getDocument('PlateStudy')\nobj = doc.getObject('Plate')\nprint(obj.Name, obj.Shape.BoundBox.ZLength, round(obj.Shape.Volume, 2))","include_screenshot":false}
```

Expect `Plate 8.0 6400.0` (mm and mm³). For a shape with no editable dimensions, measure the feature and build on the existing shape. [Worked Python examples](references/geometry.md) cover a section measurement, a closed polygonal profile, and a through-hole with a checked transaction. In Unsloth use `read_skill` with `{"name":"freecad-mcp","resource":"references/geometry.md"}` to load them.

## Recover from the tool result

| Result | Next action |
| --- | --- |
| Missing document, object, or face | Refresh the names or current face count. A new object needs an existing document. |
| `freecadcmd not found` | For background work, use the Docker/Xvfb workflow. For an explicitly requested live session, use `execute_code`. |
| Python exception | Keep useful printed output and correct the failing line. Import `Part` for `Part.*` and `Sketcher` for `Sketcher.Constraint`. Inspect any partial edit before retrying. |
| GUI timeout with a task ID | Poll `get_task_status` with that ID before retrying. If Unsloth suppresses duplicate polls, check `get_rpc_status` for dispatch health, then retrieve the terminal task result. |
| Async job ID | Poll `get_async_status` with that ID. Reserve async for long computations on detached shape copies prepared synchronously. Apply results to the document with `execute_code`. |

## Verify the finished model

For modeling requests, recompute and verify the **final feature** against the requested dimensions and geometry. Continue past an empty feature or starter primitive.

1. **Capture the target document.** In Docker, fit the final feature in the virtual 3D view, save a PNG under `/job/output` and inspect it from the host. In a live session, call `get_objects` with the document's internal `Name`, for example `{"doc_name":"PlateStudy","include_screenshot":true,"view_name":"Isometric"}`. Open the returned image and confirm the finished part is visible. If earlier features obscure it, adjust their visibility for inspection and restore any temporary changes afterward.
2. **Inspect the requested features.** Check the image for missing features, gaps, and unexpected overlaps. Request another orientation when needed, such as `Bottom` for underside details. For a live MCP close-up, confirm the target document is active, then call `get_view` with the final feature's internal `Name` as `focus_object`. For hidden geometry, set up a section or clipping plane in FreeCAD and capture that prepared viewport directly. Restore any temporary view changes afterward.
3. **Verify any correction.** If you find a problem, fix it, recompute, and inspect a fresh image. If MCP screenshots are unavailable or unusable, use a FreeCAD viewport capture or an equivalent render of the current model.

Report the measurements and visual checks you completed, along with any specific blocker. Report the delivered file location for background designs and edits. In a live session, save or export only when requested.
