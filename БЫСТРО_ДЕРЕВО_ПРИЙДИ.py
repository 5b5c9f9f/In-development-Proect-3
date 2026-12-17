import os

IGNORE = {'.git', '__pycache__', 'node_modules', '.venv', 'venv', '.idea', '.vscode'}
IGNORE_PARTS = { ".py", ".bat" }
def isIncorrect(fileName):
    if(fileName in IGNORE): return True;

    for p in IGNORE_PARTS:
        if(p in fileName): return True

    return False


def generate_tree(dir_path, prefix=""):
    lines = []
    try: items = [item for item in os.listdir(dir_path) if not isIncorrect(item)]
    except PermissionError: return lines


    items.sort(key=lambda x: (not os.path.isdir(os.path.join(dir_path, x)), x.lower()))

    for i, item in enumerate(items):
        fullPath = os.path.join(dir_path, item)
        isLast = (i == len(items) - 1)
        isDir = os.path.isdir(fullPath)

        connector = "└── " if isLast else "├── "
        display_name = f"{item}/" if isDir else item
        
        lineBase = f"{prefix}{connector}{display_name}"
        
        lines.append(lineBase)

        if(isDir):
            line = "    " if isLast else "│   "
            lines.extend(generate_tree(fullPath, prefix + line))

    return lines

if(__name__ == "__main__"):
    CWD = os.getcwd()
    CWDName = os.path.basename(CWD)

    reses = [ f"{CWDName}/" ]
    reses.extend(generate_tree(CWD))

    res = "\n".join(reses)
    
    print(res)
    input()
    
