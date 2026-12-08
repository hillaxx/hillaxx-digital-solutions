import argparse,json
from pathlib import Path
from openpyxl import load_workbook
p=argparse.ArgumentParser(description="Import Hillaxx intake JSON into Excel")
p.add_argument("json_file");p.add_argument("tracker_template");p.add_argument("-o","--output",default="Hillaxx_Project_Tracker_Imported.xlsx")
a=p.parse_args();data=json.loads(Path(a.json_file).read_text(encoding="utf-8"))
if data.get("schema")!="hillaxx-project-intake" or data.get("schema_version")!="1.0":raise SystemExit("Unsupported JSON schema")
w=load_workbook(a.tracker_template);s=w["Client Requirements"];rows={str(s.cell(r,1).value):r for r in range(5,s.max_row+1)}
done=[];unknown=[]
for rid,item in data.get("responses",{}).items():
 if rid not in rows:unknown.append(rid);continue
 v=item.get("response","")
 if isinstance(v,dict):v="; ".join(v.get("selected",[]))+("; Other: "+v["other"] if v.get("other") else "")
 elif isinstance(v,list):v="; ".join(map(str,v))
 s.cell(rows[rid],4,str(v));done.append(rid)
d=w["Project Dashboard"]
if data.get("project_name"):d["B4"]=data["project_name"]
if data.get("client_reference"):d["B5"]=data["client_reference"]
w.save(a.output);print(f"Imported {len(done)} responses into {a.output}")
if unknown:print("Unmatched IDs: "+", ".join(unknown))
print("Complete priority, approval, assignee, status, due date and notes manually.")
