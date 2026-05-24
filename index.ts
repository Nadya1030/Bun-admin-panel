import { db } from "./db";
import fs from "fs";

function render(view: string) {
  const layout = fs.readFileSync("./views/layout/main.html", "utf8");
  return layout.replace("{{content}}", view);
}

async function getJurusanOptions(selectedId: number | null = null) {
  const [rows]: any = await db.query("SELECT * FROM jurusan");
  return rows
    .map((j: any) => {
      const selected = selectedId == j.id ? "selected" : "";
      return `<option value="${j.id}" ${selected}>${j.nama_jurusan}</option>`;
    })
    .join("");
}

Bun.serve({
  port: 3000,
  async fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname;
    const method = req.method;

    try {

      // =====================
      // DASHBOARD
      // =====================
      if (method === "GET" && path === "/") {
        const [mhs]: any = await db.query("SELECT COUNT(*) as total FROM mahasiswa");
        const [jrs]: any = await db.query("SELECT COUNT(*) as total FROM jurusan");

        let view = fs.readFileSync("./views/dashboard/index.html", "utf8");
        view = view
          .replace("{{total_mahasiswa}}", mhs[0].total)
          .replace("{{total_jurusan}}", jrs[0].total);

        return new Response(render(view), {
          headers: { "Content-Type": "text/html" },
        });
      }

      // =====================
      // MAHASISWA - LIST
      // =====================
      if (method === "GET" && path === "/mahasiswa") {
        const [rows]: any = await db.query(`
          SELECT mahasiswa.id, mahasiswa.nama, mahasiswa.angkatan,
                 jurusan.nama_jurusan
          FROM mahasiswa
          LEFT JOIN jurusan ON mahasiswa.jurusan_id = jurusan.id
        `);

        let table = "";
        rows.forEach((m: any) => {
          table += `
            <tr class="border-t hover:bg-gray-50">
              <td class="p-3">${m.id}</td>
              <td class="p-3">${m.nama}</td>
              <td class="p-3">${m.nama_jurusan ?? "-"}</td>
              <td class="p-3">${m.angkatan}</td>
              <td class="p-3 flex gap-2">
                <a href="/mahasiswa/edit/${m.id}"
                  class="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded text-sm">Edit</a>
                <a href="/mahasiswa/delete/${m.id}"
                  class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
                  onclick="return confirm('Yakin hapus data ini?')">Hapus</a>
              </td>
            </tr>
          `;
        });

        let view = fs.readFileSync("./views/mahasiswa/index.html", "utf8");
        view = view.replace("{{rows}}", table);

        return new Response(render(view), {
          headers: { "Content-Type": "text/html" },
        });
      }

      // =====================
      // MAHASISWA - FORM CREATE
      // =====================
      if (method === "GET" && path === "/mahasiswa/create") {
        const options = await getJurusanOptions();
        let view = fs.readFileSync("./views/mahasiswa/create.html", "utf8");
        view = view.replace("{{options_jurusan}}", options);

        return new Response(render(view), {
          headers: { "Content-Type": "text/html" },
        });
      }

      // =====================
      // MAHASISWA - STORE
      // =====================
      if (method === "POST" && path === "/mahasiswa/store") {
        const body = await req.formData();
        await db.query(
          "INSERT INTO mahasiswa (nama, jurusan_id, angkatan) VALUES (?, ?, ?)",
          [body.get("nama"), body.get("jurusan_id"), body.get("angkatan")]
        );
        return Response.redirect("/mahasiswa", 302);
      }

      // =====================
      // MAHASISWA - FORM EDIT
      // =====================
      if (method === "GET" && path.startsWith("/mahasiswa/edit/")) {
        const id = path.split("/")[3];
        const [rows]: any = await db.query(
          "SELECT * FROM mahasiswa WHERE id=?", [id]
        );

        if (!rows.length) return new Response("Data tidak ditemukan", { status: 404 });

        const m = rows[0];
        const options = await getJurusanOptions(m.jurusan_id);

        let view = fs.readFileSync("./views/mahasiswa/edit.html", "utf8");
        view = view
          .replace("{{id}}", m.id)
          .replace("{{nama}}", m.nama)
          .replace("{{angkatan}}", m.angkatan)
          .replace("{{options_jurusan}}", options);

        return new Response(render(view), {
          headers: { "Content-Type": "text/html" },
        });
      }

      // =====================
      // MAHASISWA - UPDATE
      // =====================
      if (method === "POST" && path.startsWith("/mahasiswa/update/")) {
        const id = path.split("/")[3];
        const body = await req.formData();
        await db.query(
          "UPDATE mahasiswa SET nama=?, jurusan_id=?, angkatan=? WHERE id=?",
          [body.get("nama"), body.get("jurusan_id"), body.get("angkatan"), id]
        );
        return Response.redirect("/mahasiswa", 302);
      }

      // =====================
      // MAHASISWA - DELETE
      // =====================
      if (method === "GET" && path.startsWith("/mahasiswa/delete/")) {
        const id = path.split("/")[3];
        await db.query("DELETE FROM mahasiswa WHERE id=?", [id]);
        return Response.redirect("/mahasiswa", 302);
      }

      // =====================
      // JURUSAN - LIST
      // =====================
      if (method === "GET" && path === "/jurusan") {
        const [rows]: any = await db.query("SELECT * FROM jurusan");

        let table = "";
        rows.forEach((j: any) => {
          table += `
            <tr class="border-t hover:bg-gray-50">
              <td class="p-3">${j.id}</td>
              <td class="p-3">${j.nama_jurusan}</td>
              <td class="p-3 flex gap-2">
                <a href="/jurusan/edit/${j.id}"
                  class="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded text-sm">Edit</a>
                <a href="/jurusan/delete/${j.id}"
                  class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
                  onclick="return confirm('Yakin hapus jurusan ini?')">Hapus</a>
              </td>
            </tr>
          `;
        });

        let view = fs.readFileSync("./views/jurusan/index.html", "utf8");
        view = view.replace("{{rows}}", table);

        return new Response(render(view), {
          headers: { "Content-Type": "text/html" },
        });
      }

      // =====================
      // JURUSAN - FORM CREATE
      // =====================
      if (method === "GET" && path === "/jurusan/create") {
        const view = fs.readFileSync("./views/jurusan/create.html", "utf8");
        return new Response(render(view), {
          headers: { "Content-Type": "text/html" },
        });
      }

      // =====================
      // JURUSAN - STORE
      // =====================
      if (method === "POST" && path === "/jurusan/store") {
        const body = await req.formData();
        await db.query(
          "INSERT INTO jurusan (nama_jurusan) VALUES (?)",
          [body.get("nama_jurusan")]
        );
        return Response.redirect("/jurusan", 302);
      }

      // =====================
      // JURUSAN - FORM EDIT
      // =====================
      if (method === "GET" && path.startsWith("/jurusan/edit/")) {
        const id = path.split("/")[3];
        const [rows]: any = await db.query(
          "SELECT * FROM jurusan WHERE id=?", [id]
        );

        if (!rows.length) return new Response("Data tidak ditemukan", { status: 404 });

        const j = rows[0];
        let view = fs.readFileSync("./views/jurusan/edit.html", "utf8");
        view = view
          .replace("{{id}}", j.id)
          .replace("{{nama_jurusan}}", j.nama_jurusan);

        return new Response(render(view), {
          headers: { "Content-Type": "text/html" },
        });
      }

      // =====================
      // JURUSAN - UPDATE
      // =====================
      if (method === "POST" && path.startsWith("/jurusan/update/")) {
        const id = path.split("/")[3];
        const body = await req.formData();
        await db.query(
          "UPDATE jurusan SET nama_jurusan=? WHERE id=?",
          [body.get("nama_jurusan"), id]
        );
        return Response.redirect("/jurusan", 302);
      }

      // =====================
      // JURUSAN - DELETE
      // =====================
      if (method === "GET" && path.startsWith("/jurusan/delete/")) {
        const id = path.split("/")[3];
        await db.query("DELETE FROM jurusan WHERE id=?", [id]);
        return Response.redirect("/jurusan", 302);
      }

      return new Response("Halaman tidak ditemukan", { status: 404 });

    } catch (err) {
      console.error(err);
      return new Response("Internal Server Error", { status: 500 });
    }
  },
});

console.log("✅ Server berjalan di http://localhost:3000");
