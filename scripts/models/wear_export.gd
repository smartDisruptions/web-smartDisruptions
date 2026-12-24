extends Node3D
## Write what the yokai wear in the game (enemies/yokai_look.gd builds it in
## code: the Red Oni's shackles, the ko-oni's wrist ropes) out as JSON, in the
## model's own space, for dress.mjs. It only reads the game's files. Make a
## scene whose root is a Node3D with this script, then:
##   WEAR_OUT=/scratch/wear Godot --headless --path $GAME /scratch/wear_export.tscn
const TALL := {"ko_oni": 1.3, "oni": 3.1}
func _find(n: Node, type: String) -> Node:
	if n.is_class(type): return n
	for c in n.get_children():
		var f := _find(c, type)
		if f != null: return f
	return null
func _ready() -> void:
	for kind in TALL:
		var model: Node3D = (load("res://models/%s/%s.glb" % [kind, kind]) as PackedScene).instantiate()
		add_child(model)
		var skel: Skeleton3D = _find(model, "Skeleton3D")
		var body: MeshInstance3D = YokaiLook._body(skel)
		var k: float = TALL[kind] / maxf(body.get_aabb().size.y, 0.2)
		var to_mesh := body.global_transform.affine_inverse() * skel.global_transform
		var out := {"aabb": [var_to_str(body.get_aabb())], "pieces": []}
		for item in YokaiLook._build(skel, kind, k):
			var bi := skel.find_bone(item[0])
			var x := to_mesh * skel.get_bone_global_rest(bi)
			var a: Array = item[1].surface_get_arrays(0)
			var p := []; var n := []; var uv := []; var c := []; var u2 := []
			for i in a[Mesh.ARRAY_VERTEX].size():
				var v: Vector3 = x * a[Mesh.ARRAY_VERTEX][i]
				var m: Vector3 = (x.basis * a[Mesh.ARRAY_NORMAL][i]).normalized()
				p.append_array([v.x, v.y, v.z]); n.append_array([m.x, m.y, m.z])
				uv.append_array([a[Mesh.ARRAY_TEX_UV][i].x, a[Mesh.ARRAY_TEX_UV][i].y])
				var q: Color = a[Mesh.ARRAY_COLOR][i]; c.append_array([q.r, q.g, q.b, q.a])
			out.pieces.append({"bone": item[0], "p": p, "n": n, "uv": uv, "c": c, "idx": a[Mesh.ARRAY_INDEX]})
			print("WEAR ", kind, " ", item[0], " verts ", p.size() / 3, " origin ", x.origin)
		var f := FileAccess.open(OS.get_environment("WEAR_OUT") + "/" + kind + ".json", FileAccess.WRITE)
		f.store_string(JSON.stringify(out)); f.close()
	get_tree().quit()
