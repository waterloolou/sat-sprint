HACKS = []


def H(id, title, section, skills, spot, do, prompt, solution, choices=None, ts=None, tier="silver"):
    ex = {"prompt": prompt}
    if choices is not None:
        ex["choices"] = choices
    ex["solution"] = solution
    h = {"id": id, "title": title, "section": section, "skills": skills,
         "spotIt": spot, "doIt": do, "example": ex}
    if ts:
        h["timeSaved"] = ts
    h["tier"] = tier
    HACKS.append(h)
