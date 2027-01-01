#!/usr/bin/env python3
"""
Procedural Binary glTF 2.0 (.glb) Generator for the AAC Rotary Printing Press.
Produces public/models/news/rotary-press.glb with named mechanical sub-assemblies
(ImpressionDrum, InkPlateRoller, TransferRoller, PaperWebSpool, DriveGearLeft,
DriveGearRight, Handwheel, LeftGantry, RightGantry, InkTrough) so React Three Fiber
can spin meshed gears and rollers synchronously as newsprint unrolls.
"""

import json
import math
import os
import struct


def cross(a, b):
    return (
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    )


def normalize(v):
    l = math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2])
    if l < 1e-8:
        return (0.0, 1.0, 0.0)
    return (v[0] / l, v[1] / l, v[2] / l)


def sub(a, b):
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


class MeshBuilder:
    def __init__(self):
        self.positions = []
        self.normals = []
        self.indices = []

    def add_triangle_flat(self, p0, p1, p2):
        n = normalize(cross(sub(p1, p0), sub(p2, p0)))
        base = len(self.positions)
        self.positions.extend([p0, p1, p2])
        self.normals.extend([n, n, n])
        self.indices.extend([base, base + 1, base + 2])

    def add_quad_flat(self, p0, p1, p2, p3):
        self.add_triangle_flat(p0, p1, p2)
        self.add_triangle_flat(p0, p2, p3)

    def add_box(self, cx, cy, cz, sx, sy, sz):
        hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
        v = [
            (cx - hx, cy - hy, cz + hz),  # 0 Front BL
            (cx + hx, cy - hy, cz + hz),  # 1 Front BR
            (cx + hx, cy + hy, cz + hz),  # 2 Front TR
            (cx - hx, cy + hy, cz + hz),  # 3 Front TL
            (cx - hx, cy - hy, cz - hz),  # 4 Back BL
            (cx + hx, cy - hy, cz - hz),  # 5 Back BR
            (cx + hx, cy + hy, cz - hz),  # 6 Back TR
            (cx - hx, cy + hy, cz - hz),  # 7 Back TL
        ]
        self.add_quad_flat(v[0], v[1], v[2], v[3])  # Front +Z
        self.add_quad_flat(v[5], v[4], v[7], v[6])  # Back -Z
        self.add_quad_flat(v[3], v[2], v[6], v[7])  # Top +Y
        self.add_quad_flat(v[4], v[5], v[1], v[0])  # Bottom -Y
        self.add_quad_flat(v[1], v[5], v[6], v[2])  # Right +X
        self.add_quad_flat(v[4], v[0], v[3], v[7])  # Left -X

    def add_cylinder_x(self, cx, cy, cz, radius, length, segments=32, capped=True):
        """Cylinder aligned along X axis centered at (cx, cy, cz)."""
        hx = length * 0.5
        base = len(self.positions)
        for i in range(segments + 1):
            a = (2.0 * math.pi * i) / segments
            ny = math.cos(a)
            nz = math.sin(a)
            py = cy + ny * radius
            pz = cz + nz * radius
            self.positions.append((cx - hx, py, pz))
            self.normals.append((0.0, ny, nz))
            self.positions.append((cx + hx, py, pz))
            self.normals.append((0.0, ny, nz))

        for i in range(segments):
            i0 = base + i * 2
            i1 = i0 + 1
            i2 = i0 + 2
            i3 = i0 + 3
            self.indices.extend([i0, i2, i1, i1, i2, i3])

        if capped:
            # Left cap (-X)
            lc = len(self.positions)
            self.positions.append((cx - hx, cy, cz))
            self.normals.append((-1.0, 0.0, 0.0))
            for i in range(segments + 1):
                a = (2.0 * math.pi * i) / segments
                self.positions.append(
                    (cx - hx, cy + math.cos(a) * radius, cz + math.sin(a) * radius)
                )
                self.normals.append((-1.0, 0.0, 0.0))
            for i in range(segments):
                self.indices.extend([lc, lc + 1 + i + 1, lc + 1 + i])

            # Right cap (+X)
            rc = len(self.positions)
            self.positions.append((cx + hx, cy, cz))
            self.normals.append((1.0, 0.0, 0.0))
            for i in range(segments + 1):
                a = (2.0 * math.pi * i) / segments
                self.positions.append(
                    (cx + hx, cy + math.cos(a) * radius, cz + math.sin(a) * radius)
                )
                self.normals.append((1.0, 0.0, 0.0))
            for i in range(segments):
                self.indices.extend([rc, rc + 1 + i, rc + 1 + i + 1])

    def add_gear_x(self, cx, cy, cz, inner_r, outer_r, thickness, teeth=18):
        """Toothed spur gear centered on X axis."""
        self.add_cylinder_x(cx, cy, cz, inner_r, thickness, segments=teeth * 2, capped=True)
        tooth_w = thickness * 0.92
        tooth_h = outer_r - inner_r
        tooth_chord = (2.0 * math.pi * inner_r / teeth) * 0.44
        for t in range(teeth):
            a = (2.0 * math.pi * t) / teeth
            ny = math.cos(a)
            nz = math.sin(a)
            ty = cy + ny * (inner_r + tooth_h * 0.42)
            tz = cz + nz * (inner_r + tooth_h * 0.42)
            # Oriented prism tooth rotated around X by `a`
            ca, sa = math.cos(a), math.sin(a)
            hx = tooth_w * 0.5
            ht = tooth_chord * 0.5
            hr = tooth_h * 0.58
            pts_local = [
                (-hx, -hr, -ht),
                (hx, -hr, -ht),
                (hx, hr, -ht * 0.68),
                (-hx, hr, -ht * 0.68),
                (-hx, -hr, ht),
                (hx, -hr, ht),
                (hx, hr, ht * 0.68),
                (-hx, hr, ht * 0.68),
            ]
            pts = []
            for lx, ly, lz in pts_local:
                ry = ly * ca - lz * sa + ty
                rz = ly * sa + lz * ca + tz
                pts.append((cx + lx, ry, rz))
            self.add_quad_flat(pts[0], pts[1], pts[2], pts[3])
            self.add_quad_flat(pts[5], pts[4], pts[7], pts[6])
            self.add_quad_flat(pts[3], pts[2], pts[6], pts[7])
            self.add_quad_flat(pts[4], pts[5], pts[1], pts[0])
            self.add_quad_flat(pts[1], pts[5], pts[6], pts[2])
            self.add_quad_flat(pts[4], pts[0], pts[3], pts[7])

    def add_handwheel_x(self, cx, cy, cz, radius, thickness=0.07):
        """Spoked operator flywheel/handwheel centered on X axis."""
        self.add_cylinder_x(cx, cy, cz, radius * 0.24, thickness * 1.4, segments=20)
        # Rim approximated from 24 faceted ring segments
        segs = 24
        r_mid = radius
        r_tube = thickness * 0.55
        for i in range(segs):
            a0 = (2.0 * math.pi * i) / segs
            a1 = (2.0 * math.pi * (i + 1)) / segs
            for s_off in range(6):
                b0 = (2.0 * math.pi * s_off) / 6
                b1 = (2.0 * math.pi * (s_off + 1)) / 6

                def ring_pt(a, b):
                    rr = r_mid + math.cos(b) * r_tube
                    px = cx + math.sin(b) * r_tube
                    return (px, cy + math.cos(a) * rr, cz + math.sin(a) * rr)

                p00 = ring_pt(a0, b0)
                p10 = ring_pt(a1, b0)
                p11 = ring_pt(a1, b1)
                p01 = ring_pt(a0, b1)
                self.add_quad_flat(p00, p10, p11, p01)

        # 5 radial spokes + crank handle
        for s in range(5):
            a = (2.0 * math.pi * s) / 5
            ca, sa = math.cos(a), math.sin(a)
            spoke_len = radius * 0.78
            hy = cy + ca * (spoke_len * 0.5)
            hz = cz + sa * (spoke_len * 0.5)
            hx = thickness * 0.32
            hw = 0.032
            hl = spoke_len * 0.5
            local = [
                (-hx, -hl, -hw),
                (hx, -hl, -hw),
                (hx, hl, -hw),
                (-hx, hl, -hw),
                (-hx, -hl, hw),
                (hx, -hl, hw),
                (hx, hl, hw),
                (-hx, hl, hw),
            ]
            pts = [(cx + lx, ly * ca - lz * sa + hy, ly * sa + lz * ca + hz) for lx, ly, lz in local]
            self.add_quad_flat(pts[0], pts[1], pts[2], pts[3])
            self.add_quad_flat(pts[5], pts[4], pts[7], pts[6])
            self.add_quad_flat(pts[3], pts[2], pts[6], pts[7])
            self.add_quad_flat(pts[4], pts[5], pts[1], pts[0])
            self.add_quad_flat(pts[1], pts[5], pts[6], pts[2])
            self.add_quad_flat(pts[4], pts[0], pts[3], pts[7])

        # Protruding brass crank grip
        self.add_cylinder_x(cx + 0.14, cy + radius * 0.85, cz, 0.036, 0.24, segments=14)


def build_press_glb(out_path):
    materials = [
        # 0: Cast Iron Gantry Frame (dark charcoal metallic)
        {
            "name": "CastIron",
            "pbrMetallicRoughness": {
                "baseColorFactor": [0.13, 0.12, 0.11, 1.0],
                "metallicFactor": 0.76,
                "roughnessFactor": 0.44,
            },
        },
        # 1: Brushed Steel Drum
        {
            "name": "BrushedSteel",
            "pbrMetallicRoughness": {
                "baseColorFactor": [0.62, 0.64, 0.68, 1.0],
                "metallicFactor": 0.90,
                "roughnessFactor": 0.26,
            },
        },
        # 2: Aged Ink Plate Roller (deep blue-black inked steel)
        {
            "name": "InkedPlate",
            "pbrMetallicRoughness": {
                "baseColorFactor": [0.10, 0.11, 0.15, 1.0],
                "metallicFactor": 0.68,
                "roughnessFactor": 0.30,
            },
        },
        # 3: Burnished Brass Hardware & Gears
        {
            "name": "BurnishedBrass",
            "pbrMetallicRoughness": {
                "baseColorFactor": [0.80, 0.60, 0.28, 1.0],
                "metallicFactor": 0.88,
                "roughnessFactor": 0.28,
            },
        },
        # 4: Rolled Blank Newsprint Spool
        {
            "name": "NewsprintRoll",
            "pbrMetallicRoughness": {
                "baseColorFactor": [0.93, 0.90, 0.82, 1.0],
                "metallicFactor": 0.0,
                "roughnessFactor": 0.88,
            },
        },
    ]

    nodes = []
    meshes = []
    accessors = []
    buffer_views = []
    bin_chunks = bytearray()

    def add_mesh_node(name, builder, mat_idx, translation=(0.0, 0.0, 0.0)):
        # Pad bin to 4-byte alignment
        while len(bin_chunks) % 4 != 0:
            bin_chunks.append(0)

        pos_bytes = bytearray()
        norm_bytes = bytearray()
        min_v = [1e9, 1e9, 1e9]
        max_v = [-1e9, -1e9, -1e9]

        for p in builder.positions:
            for k in range(3):
                min_v[k] = min(min_v[k], p[k])
                max_v[k] = max(max_v[k], p[k])
            pos_bytes.extend(struct.pack("<fff", *p))

        for n in builder.normals:
            norm_bytes.extend(struct.pack("<fff", *n))

        idx_bytes = bytearray()
        for idx in builder.indices:
            idx_bytes.extend(struct.pack("<H", idx))

        # BufferView & Accessor: POSITION
        pos_offset = len(bin_chunks)
        bin_chunks.extend(pos_bytes)
        bv_pos = len(buffer_views)
        buffer_views.append(
            {"buffer": 0, "byteOffset": pos_offset, "byteLength": len(pos_bytes), "target": 34962}
        )
        acc_pos = len(accessors)
        accessors.append(
            {
                "bufferView": bv_pos,
                "componentType": 5126,
                "count": len(builder.positions),
                "type": "VEC3",
                "min": min_v,
                "max": max_v,
            }
        )

        # BufferView & Accessor: NORMAL
        norm_offset = len(bin_chunks)
        bin_chunks.extend(norm_bytes)
        bv_norm = len(buffer_views)
        buffer_views.append(
            {"buffer": 0, "byteOffset": norm_offset, "byteLength": len(norm_bytes), "target": 34962}
        )
        acc_norm = len(accessors)
        accessors.append(
            {
                "bufferView": bv_norm,
                "componentType": 5126,
                "count": len(builder.normals),
                "type": "VEC3",
            }
        )

        # BufferView & Accessor: INDICES
        idx_offset = len(bin_chunks)
        bin_chunks.extend(idx_bytes)
        while len(bin_chunks) % 4 != 0:
            bin_chunks.append(0)
        bv_idx = len(buffer_views)
        buffer_views.append(
            {"buffer": 0, "byteOffset": idx_offset, "byteLength": len(idx_bytes), "target": 34963}
        )
        acc_idx = len(accessors)
        accessors.append(
            {
                "bufferView": bv_idx,
                "componentType": 5123,
                "count": len(builder.indices),
                "type": "SCALAR",
            }
        )

        mesh_idx = len(meshes)
        meshes.append(
            {
                "name": name,
                "primitives": [
                    {
                        "attributes": {"POSITION": acc_pos, "NORMAL": acc_norm},
                        "indices": acc_idx,
                        "material": mat_idx,
                    }
                ],
            }
        )
        node_idx = len(nodes)
        nodes.append(
            {
                "name": name,
                "mesh": mesh_idx,
                "translation": list(translation),
            }
        )
        return node_idx

    root_children = []

    # 1. Left & Right Cast-Iron Arch Gantries + Tension Tie Crossbars (static chassis)
    gantry_b = MeshBuilder()
    for sx in (-2.08, 2.08):
        gantry_b.add_box(sx, -0.58, 0.0, 0.18, 0.24, 2.05)  # heavy base foot
        gantry_b.add_box(sx, 0.12, -0.45, 0.16, 1.32, 0.34)  # rear stanchion
        gantry_b.add_box(sx, 0.10, 0.42, 0.16, 1.24, 0.32)   # front stanchion
        gantry_b.add_box(sx, 0.72, 0.0, 0.16, 0.22, 1.22)    # upper arch bridge
        gantry_b.add_cylinder_x(sx, 0.0, 0.0, 0.19, 0.24, segments=20)    # main bearing housing
        gantry_b.add_cylinder_x(sx, 0.68, -0.14, 0.15, 0.22, segments=18)  # upper plate bearing
    # Cross tie rods
    gantry_b.add_cylinder_x(0.0, -0.52, 0.78, 0.045, 4.16, segments=14)
    gantry_b.add_cylinder_x(0.0, 0.80, -0.32, 0.045, 4.16, segments=14)
    root_children.append(add_mesh_node("PressGantry", gantry_b, 0))

    # 2. Brass Cross-Bar & Ink Trough Assembly
    trough_b = MeshBuilder()
    trough_b.add_box(0.0, 0.96, -0.14, 3.84, 0.14, 0.34)
    trough_b.add_cylinder_x(0.0, 0.34, 0.56, 0.038, 4.02, segments=14)  # paper exit guide bar
    root_children.append(add_mesh_node("InkTrough", trough_b, 3))

    # 3. Main Lower Steel Impression Drum (origin at rotational axis [0, 0, 0])
    drum_b = MeshBuilder()
    drum_b.add_cylinder_x(0.0, 0.0, 0.0, 0.38, 3.76, segments=36)
    drum_b.add_cylinder_x(-1.92, 0.0, 0.0, 0.41, 0.08, segments=28)  # left collar
    drum_b.add_cylinder_x(1.92, 0.0, 0.0, 0.41, 0.08, segments=28)   # right collar
    drum_b.add_cylinder_x(0.0, 0.0, 0.0, 0.10, 4.56, segments=16)    # steel axle shaft
    root_children.append(add_mesh_node("ImpressionDrum", drum_b, 1, (0.0, 0.0, 0.0)))

    # 4. Upper Inked Plate Roller (origin at [0, 0.68, -0.14])
    plate_b = MeshBuilder()
    plate_b.add_cylinder_x(0.0, 0.0, 0.0, 0.28, 3.76, segments=32)
    plate_b.add_cylinder_x(0.0, 0.0, 0.0, 0.08, 4.44, segments=16)
    root_children.append(add_mesh_node("InkPlateRoller", plate_b, 2, (0.0, 0.68, -0.14)))

    # 5. Rear Paper Web Supply Spool (origin at [0, 0.22, -0.92])
    spool_b = MeshBuilder()
    spool_b.add_cylinder_x(0.0, 0.0, 0.0, 0.32, 3.68, segments=32)
    root_children.append(add_mesh_node("PaperWebSpool", spool_b, 4, (0.0, 0.22, -0.92)))

    # 6. Toothed Brass Drive Gears (Left & Right) + Spoked Operator Handwheel
    gear_l_b = MeshBuilder()
    gear_l_b.add_gear_x(0.0, 0.0, 0.0, 0.36, 0.47, 0.09, teeth=20)
    root_children.append(add_mesh_node("DriveGearLeft", gear_l_b, 3, (-2.24, 0.0, 0.0)))

    gear_r_b = MeshBuilder()
    gear_r_b.add_gear_x(0.0, 0.0, 0.0, 0.26, 0.36, 0.09, teeth=16)
    root_children.append(add_mesh_node("DriveGearUpper", gear_r_b, 3, (-2.24, 0.68, -0.14)))

    wheel_b = MeshBuilder()
    wheel_b.add_handwheel_x(0.0, 0.0, 0.0, 0.46, 0.08)
    root_children.append(add_mesh_node("Handwheel", wheel_b, 3, (2.26, 0.0, 0.0)))

    # Root group node
    root_idx = len(nodes)
    nodes.append({"name": "RotaryPrintingPress", "children": root_children})

    gltf = {
        "asset": {"version": "2.0", "generator": "aac-press-glb-generator"},
        "scene": 0,
        "scenes": [{"nodes": [root_idx]}],
        "nodes": nodes,
        "meshes": meshes,
        "materials": materials,
        "accessors": accessors,
        "bufferViews": buffer_views,
        "buffers": [{"byteLength": len(bin_chunks)}],
    }

    json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    while len(json_bytes) % 4 != 0:
        json_bytes += b" "

    total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_chunks)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "wb") as f:
        # GLB Header
        f.write(struct.pack("<III", 0x46546C67, 2, total_len))
        # JSON Chunk
        f.write(struct.pack("<II", len(json_bytes), 0x4E4F534A))
        f.write(json_bytes)
        # BIN Chunk
        f.write(struct.pack("<II", len(bin_chunks), 0x004E4942))
        f.write(bin_chunks)

    print(f"Generated {out_path} ({total_len} bytes, {len(meshes)} sub-assemblies)")


if __name__ == "__main__":
    script_dir = os.path.dirname(os.path.abspath(__file__))
    repo_root = os.path.dirname(script_dir)
    target_glb = os.path.join(repo_root, "public", "models", "news", "rotary-press.glb")
    build_press_glb(target_glb)
