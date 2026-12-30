import { AVATARS, AVATAR_GROUPS, Avatar, avatarSrc } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 24, width: "100%" }}>
      {AVATAR_GROUPS.map((group) => (
        <section key={group.id} aria-label={group.label}>
          <div style={{ marginBottom: 10, fontSize: 13, fontWeight: 500 }}>{group.label}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(56px, 1fr))", gap: 12 }}>
            {AVATARS.filter((a) => a.group === group.id).map((a) => <Avatar key={a.id} src={avatarSrc(a.id)} name={a.name} size={56} square={group.id === "marks"} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
