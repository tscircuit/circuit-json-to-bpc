import { expect, test } from "bun:test"
import { runTscircuitCode } from "tscircuit"
import { convertCircuitJsonToBpc } from "../lib"

test("inferNetLabels assigns readable NL_ IDs when useReadableIds is enabled", async () => {
  const circuitJson = await runTscircuitCode(`
    export default () => (
      <board routingDisabled>
        <resistor name="R1" resistance="1k" connections={{ pin1: "net.VCC" }} />
        <capacitor name="C1" capacitance="100nF" connections={{ pin1: "net.VCC", pin2: "net.GND" }} />
      </board>
    )
  `)

  const withoutExplicit = circuitJson.filter(
    (element) => element.type !== "schematic_net_label",
  )
  const bpcGraph = convertCircuitJsonToBpc(withoutExplicit, {
    inferNetLabels: true,
    useReadableIds: true,
  })

  const boxIds = bpcGraph.boxes.map((box) => box.boxId)
  expect(boxIds.some((id) => id.startsWith("NL_VCC"))).toBe(true)
  expect(boxIds.some((id) => id.startsWith("netlabel_for_"))).toBe(false)
})
