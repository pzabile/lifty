import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { createClient } from "@libsql/client";
import bcrypt from "bcryptjs";

const libsql = createClient({
  url: process.env.DATABASE_URL || "file:./prisma/dev.db",
});
const adapter = new PrismaLibSql(libsql);
const prisma = new PrismaClient({ adapter });

function slug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

const exercises = [
  { name: "Barbell Bench Press", category: "Barbell", muscleGroup: "chest", muscles: ["chest", "triceps", "shoulders"], instructions: "Lie flat on bench.\nGrip bar slightly wider than shoulder width.\nUnrack and lower bar to chest.\nPress bar back up explosively.\nLock out at top.", tips: "Keep shoulder blades pinched together. Feet flat on floor. Drive through the bar." },
  { name: "Incline Barbell Bench Press", category: "Barbell", muscleGroup: "chest", muscles: ["chest", "shoulders", "triceps"], instructions: "Set bench to 30-45 degrees.\nLie back and grip bar wider than shoulders.\nLower bar to upper chest.\nPress up and slightly back.", tips: "Avoid excessive arch. Focus on upper chest contraction." },
  { name: "Decline Barbell Bench Press", category: "Barbell", muscleGroup: "chest", muscles: ["chest", "triceps"], instructions: "Set bench to -15 to -30 degrees.\nGrip bar slightly wider than shoulders.\nLower bar to lower chest.\nPress back up.", tips: "Great for targeting the lower chest. Ensure feet are secured." },
  { name: "Dumbbell Bench Press", category: "Dumbbell", muscleGroup: "chest", muscles: ["chest", "triceps", "shoulders"], instructions: "Lie on bench holding dumbbells at chest level.\nPress dumbbells up until arms are extended.\nSlowly lower back to chest.", tips: "Greater range of motion than barbell. Control the negative." },
  { name: "Dumbbell Flyes", category: "Dumbbell", muscleGroup: "chest", muscles: ["chest"], instructions: "Lie on bench with dumbbells above chest, slight bend in elbows.\nLower arms out to sides in arc motion.\nReturn to starting position squeezing chest.", tips: "Feel the stretch at the bottom. Don't go too heavy." },
  { name: "Incline Dumbbell Press", category: "Dumbbell", muscleGroup: "chest", muscles: ["chest", "shoulders", "triceps"], instructions: "Set bench to 30-45 degrees.\nPress dumbbells from shoulder level to above chest.\nControl the descent.", tips: "Great upper chest builder. Keep core tight." },
  { name: "Cable Crossover", category: "Cable", muscleGroup: "chest", muscles: ["chest"], instructions: "Stand between cable towers set high.\nGrasp handles and step forward.\nBring hands together in arc motion.\nSlowly return to start.", tips: "Feel the squeeze at peak contraction. Keep slight bend in elbows." },
  { name: "Push-Up", category: "Bodyweight", muscleGroup: "chest", muscles: ["chest", "triceps", "core"], instructions: "Start in plank position, hands slightly wider than shoulders.\nLower chest to floor.\nPush back up.", tips: "Keep body rigid. Full range of motion." },
  { name: "Barbell Deadlift", category: "Barbell", muscleGroup: "back", muscles: ["back", "hamstrings", "glutes", "core"], instructions: "Stand with feet hip-width, bar over mid-foot.\nHinge at hips and grip bar.\nBrace core and lift by driving hips forward.\nStand tall at top.\nHinge and lower with control.", tips: "Keep bar close to body. Neutral spine throughout. Biggest bang for your buck." },
  { name: "Barbell Row", category: "Barbell", muscleGroup: "back", muscles: ["back", "biceps", "shoulders"], instructions: "Hinge forward 45 degrees holding bar.\nPull bar to lower chest/upper abdomen.\nLower with control.", tips: "Lead with elbows. Squeeze shoulder blades together at top." },
  { name: "T-Bar Row", category: "Machine", muscleGroup: "back", muscles: ["back", "biceps"], instructions: "Straddle the T-bar, hinge forward.\nGrip handles and row toward chest.\nLower with control.", tips: "Keep back neutral. Great middle back thickness builder." },
  { name: "Pull-Up", category: "Bodyweight", muscleGroup: "back", muscles: ["back", "biceps"], instructions: "Hang from bar with overhand grip.\nPull chest to bar.\nLower slowly.", tips: "Full range of motion. Avoid kipping unless training for it." },
  { name: "Chin-Up", category: "Bodyweight", muscleGroup: "back", muscles: ["back", "biceps"], instructions: "Hang from bar with underhand grip.\nPull chin above bar.\nLower slowly.", tips: "More bicep involvement than pull-up. Great supinator." },
  { name: "Lat Pulldown", category: "Cable", muscleGroup: "back", muscles: ["back", "biceps"], instructions: "Sit at pulldown machine, grip bar wide.\nPull bar to upper chest.\nSqueeze lats at bottom.\nReturn with control.", tips: "Lead with elbows. Avoid leaning too far back." },
  { name: "Cable Row", category: "Cable", muscleGroup: "back", muscles: ["back", "biceps"], instructions: "Sit at cable row, grasp handle.\nRow handle to stomach.\nSqueeze shoulder blades.\nReturn with control.", tips: "Keep back upright. Don't rock. Drive elbows back." },
  { name: "Single Arm Dumbbell Row", category: "Dumbbell", muscleGroup: "back", muscles: ["back", "biceps"], instructions: "Brace one hand and knee on bench.\nHold dumbbell in other hand.\nRow dumbbell to hip.\nLower with control.", tips: "Allows full range of motion. Great for identifying imbalances." },
  { name: "Barbell Overhead Press", category: "Barbell", muscleGroup: "shoulders", muscles: ["shoulders", "triceps", "core"], instructions: "Stand holding bar at shoulder height.\nPress bar overhead until arms locked.\nLower to starting position.", tips: "Brace core. Press bar in straight line. Great overall shoulder builder." },
  { name: "Dumbbell Shoulder Press", category: "Dumbbell", muscleGroup: "shoulders", muscles: ["shoulders", "triceps"], instructions: "Sit or stand with dumbbells at ear level.\nPress overhead until arms extended.\nLower to start.", tips: "Greater range of motion. Neutral grip is easier on joints." },
  { name: "Lateral Raise", category: "Dumbbell", muscleGroup: "shoulders", muscles: ["shoulders"], instructions: "Stand holding dumbbells at sides.\nRaise arms out to sides to shoulder height.\nLower slowly.", tips: "Keep slight bend in elbows. Lead with pinkies. Control the negative." },
  { name: "Front Raise", category: "Dumbbell", muscleGroup: "shoulders", muscles: ["shoulders"], instructions: "Hold dumbbells in front of thighs.\nRaise one or both arms in front to shoulder height.\nLower slowly.", tips: "Targets anterior deltoid. Don't swing." },
  { name: "Face Pull", category: "Cable", muscleGroup: "shoulders", muscles: ["shoulders"], instructions: "Set cable at face height with rope attachment.\nPull rope to face, splitting hands at ear level.\nReturn slowly.", tips: "Critical for shoulder health and rear delt development. High reps work well." },
  { name: "Arnold Press", category: "Dumbbell", muscleGroup: "shoulders", muscles: ["shoulders"], instructions: "Start with dumbbells at chin, palms facing you.\nAs you press up, rotate palms forward.\nReverse on the way down.", tips: "Hits all three deltoid heads. Great for shoulder size." },
  { name: "Reverse Dumbbell Flyes", category: "Dumbbell", muscleGroup: "shoulders", muscles: ["shoulders"], instructions: "Bend forward 45 degrees, holding dumbbells.\nRaise arms out to sides.\nSqueeze rear delts at top.", tips: "Target rear delts and upper back. Keep soft bend in elbows." },
  { name: "Barbell Curl", category: "Barbell", muscleGroup: "biceps", muscles: ["biceps"], instructions: "Stand holding barbell at arm's length.\nCurl bar to shoulder height.\nLower slowly.", tips: "Don't swing. Keep elbows at sides. Full range of motion." },
  { name: "Dumbbell Curl", category: "Dumbbell", muscleGroup: "biceps", muscles: ["biceps"], instructions: "Stand holding dumbbells at sides.\nCurl one or both to shoulder height.\nSupinate at top.\nLower slowly.", tips: "Full supination at peak for maximum bicep contraction." },
  { name: "Hammer Curl", category: "Dumbbell", muscleGroup: "biceps", muscles: ["biceps", "forearms"], instructions: "Hold dumbbells with neutral grip.\nCurl to shoulder height keeping neutral grip.\nLower slowly.", tips: "Hits brachialis and brachioradialis. Great for arm thickness." },
  { name: "Preacher Curl", category: "Barbell", muscleGroup: "biceps", muscles: ["biceps"], instructions: "Sit at preacher bench, drape arms over pad.\nCurl bar to chin.\nLower slowly to full extension.", tips: "Eliminates cheating. Great for bicep peak." },
  { name: "Incline Dumbbell Curl", category: "Dumbbell", muscleGroup: "biceps", muscles: ["biceps"], instructions: "Sit on incline bench, arms hanging back.\nCurl dumbbells to shoulders.\nLower to full stretch.", tips: "Greater stretch at bottom. Excellent for long head." },
  { name: "Cable Curl", category: "Cable", muscleGroup: "biceps", muscles: ["biceps"], instructions: "Stand facing cable with bar or rope.\nCurl to chin.\nLower slowly.", tips: "Constant tension throughout movement." },
  { name: "Concentration Curl", category: "Dumbbell", muscleGroup: "biceps", muscles: ["biceps"], instructions: "Sit with elbow braced against inner thigh.\nCurl dumbbell to shoulder.\nLower slowly.", tips: "Maximum isolation. Great finisher." },
  { name: "Close Grip Bench Press", category: "Barbell", muscleGroup: "triceps", muscles: ["triceps", "chest"], instructions: "Lie on bench with hands shoulder-width on bar.\nLower bar to lower chest.\nPress up.", tips: "Keep elbows close to body. Don't use too narrow a grip." },
  { name: "Skull Crusher", category: "Barbell", muscleGroup: "triceps", muscles: ["triceps"], instructions: "Lie on bench holding bar at arms length above chest.\nBend elbows lowering bar to forehead.\nExtend arms back up.", tips: "Keep upper arms stationary. Great for tricep mass." },
  { name: "Tricep Dips", category: "Bodyweight", muscleGroup: "triceps", muscles: ["triceps", "chest"], instructions: "Grip parallel bars, arms extended.\nLower body by bending elbows to 90 degrees.\nPush back up.", tips: "Stay upright for tricep focus. Lean forward for chest emphasis." },
  { name: "Tricep Pushdown", category: "Cable", muscleGroup: "triceps", muscles: ["triceps"], instructions: "Face cable with bar or rope, elbows at sides.\nPush handle down until arms extended.\nReturn slowly.", tips: "Keep upper arms stationary. Squeeze at bottom." },
  { name: "Overhead Tricep Extension", category: "Dumbbell", muscleGroup: "triceps", muscles: ["triceps"], instructions: "Hold dumbbell overhead with both hands.\nBend elbows lowering weight behind head.\nExtend back up.", tips: "Great for long head stretch. Keep elbows in." },
  { name: "Diamond Push-Up", category: "Bodyweight", muscleGroup: "triceps", muscles: ["triceps", "chest"], instructions: "Form diamond shape with hands.\nLower chest to hands.\nPush back up.", tips: "Maximum tricep isolation bodyweight exercise." },
  { name: "Barbell Back Squat", category: "Barbell", muscleGroup: "quads", muscles: ["quads", "glutes", "hamstrings", "core"], instructions: "Bar on upper back.\nFeet shoulder width, toes out slightly.\nSquat down until thighs parallel.\nDrive up through heels.", tips: "King of exercises. Keep chest up, knees out. Brace core hard." },
  { name: "Front Squat", category: "Barbell", muscleGroup: "quads", muscles: ["quads", "core", "glutes"], instructions: "Bar in front rack position.\nSquat down keeping torso upright.\nDrive up through whole foot.", tips: "More quad dominant than back squat. Requires mobility." },
  { name: "Leg Press", category: "Machine", muscleGroup: "quads", muscles: ["quads", "glutes", "hamstrings"], instructions: "Sit in machine, feet shoulder width on platform.\nRelease safeties and lower platform to 90 degrees.\nPress back up without locking out.", tips: "Don't lock knees at top. Foot placement changes emphasis." },
  { name: "Hack Squat", category: "Machine", muscleGroup: "quads", muscles: ["quads", "glutes"], instructions: "Position on hack squat with shoulders under pads.\nLower to 90 degrees.\nDrive back up.", tips: "Great quad isolation. Keep feet low for more quad emphasis." },
  { name: "Bulgarian Split Squat", category: "Dumbbell", muscleGroup: "quads", muscles: ["quads", "glutes", "hamstrings"], instructions: "Rear foot elevated on bench.\nLower front leg until thigh parallel.\nDrive back up through heel.", tips: "Brutal but effective. Great for quad size and balance." },
  { name: "Leg Extension", category: "Machine", muscleGroup: "quads", muscles: ["quads"], instructions: "Sit in machine, pad on front of ankles.\nExtend legs to straight.\nLower slowly.", tips: "Pure quad isolation. Great for VMO. Control the negative." },
  { name: "Lunges", category: "Dumbbell", muscleGroup: "quads", muscles: ["quads", "glutes"], instructions: "Hold dumbbells at sides.\nStep forward into lunge.\nReturn to start or walk forward.\nAlternate legs.", tips: "Keep front knee behind toes. Stay upright." },
  { name: "Romanian Deadlift", category: "Barbell", muscleGroup: "hamstrings", muscles: ["hamstrings", "glutes", "back"], instructions: "Stand holding bar at hip level.\nHinge at hips pushing them back.\nLower bar along legs feeling hamstring stretch.\nDrive hips forward to return.", tips: "Feel the stretch in hamstrings. Keep back neutral. Great hamstring builder." },
  { name: "Leg Curl", category: "Machine", muscleGroup: "hamstrings", muscles: ["hamstrings"], instructions: "Lie face down in machine, pad on back of ankles.\nCurl heels toward glutes.\nLower slowly.", tips: "Full range of motion. Pause and squeeze at top." },
  { name: "Seated Leg Curl", category: "Machine", muscleGroup: "hamstrings", muscles: ["hamstrings"], instructions: "Sit in machine, pad on back of ankles.\nCurl legs down.\nReturn slowly.", tips: "More hamstring stretch than lying version." },
  { name: "Hip Thrust", category: "Barbell", muscleGroup: "glutes", muscles: ["glutes", "hamstrings"], instructions: "Shoulders on bench, bar across hips.\nDrive hips up until body horizontal.\nSqueeze glutes at top.\nLower slowly.", tips: "Best glute builder. Full hip extension at top. Pause at top." },
  { name: "Sumo Deadlift", category: "Barbell", muscleGroup: "glutes", muscles: ["glutes", "hamstrings", "back", "quads"], instructions: "Wide stance, toes pointing out.\nGrip bar inside legs.\nDrive hips forward to lift.\nLower with control.", tips: "More glute and inner thigh emphasis than conventional." },
  { name: "Good Morning", category: "Barbell", muscleGroup: "hamstrings", muscles: ["hamstrings", "glutes", "back"], instructions: "Bar on upper back.\nHinge at hips, bending forward until parallel.\nDrive hips forward to return.", tips: "Keep slight knee bend. Great posterior chain movement. Don't round back." },
  { name: "Plank", category: "Bodyweight", muscleGroup: "core", muscles: ["core"], instructions: "Forearms on floor, body in straight line.\nHold position.", tips: "Don't let hips sag or rise. Breathe normally. Quality over duration." },
  { name: "Ab Wheel Rollout", category: "Bodyweight", muscleGroup: "core", muscles: ["core", "back"], instructions: "Kneel holding ab wheel.\nRoll forward as far as possible.\nReturn to start using core.", tips: "One of the best core exercises. Start small range, progress over time." },
  { name: "Cable Crunch", category: "Cable", muscleGroup: "core", muscles: ["core"], instructions: "Kneel facing high cable with rope.\nCrunch down pulling rope toward knees.\nReturn slowly.", tips: "Focus on spinal flexion, not hip flexion." },
  { name: "Hanging Leg Raise", category: "Bodyweight", muscleGroup: "core", muscles: ["core"], instructions: "Hang from pull-up bar.\nRaise legs to 90 degrees or higher.\nLower slowly.", tips: "Avoid swinging. Works lower abs." },
  { name: "Russian Twist", category: "Bodyweight", muscleGroup: "core", muscles: ["core"], instructions: "Sit with knees bent, lean back 45 degrees.\nRotate torso side to side.\nAdd weight for progression.", tips: "Targets obliques. Keep feet off floor for more difficulty." },
  { name: "Dead Bug", category: "Bodyweight", muscleGroup: "core", muscles: ["core"], instructions: "Lie on back, arms up, knees 90 degrees.\nExtend opposite arm/leg to floor.\nReturn and repeat other side.", tips: "Anti-extension core exercise. Great for lower back health." },
  { name: "Standing Calf Raise", category: "Machine", muscleGroup: "calves", muscles: ["calves"], instructions: "Stand on calf raise machine or step.\nRaise heels as high as possible.\nLower until full stretch.", tips: "Full range of motion. Pause at top and bottom. High reps work well." },
  { name: "Seated Calf Raise", category: "Machine", muscleGroup: "calves", muscles: ["calves"], instructions: "Sit in machine with pads on knees.\nRaise feet on toes.\nLower for full stretch.", tips: "Targets soleus more than standing version." },
  { name: "Kettlebell Swing", category: "Kettlebell", muscleGroup: "glutes", muscles: ["glutes", "hamstrings", "back", "core"], instructions: "Feet shoulder-width, kettlebell between feet.\nHinge and grip bell.\nDrive hips forward explosively, swinging bell to shoulder height.\nHinge back and repeat.", tips: "It's a hip hinge not a squat. Power from glutes. Great cardio and strength combo." },
  { name: "Kettlebell Goblet Squat", category: "Kettlebell", muscleGroup: "quads", muscles: ["quads", "glutes", "core"], instructions: "Hold kettlebell at chest level.\nSquat down keeping torso upright.\nDrive back up.", tips: "Great beginner squat. Helps with upright torso." },
  { name: "Kettlebell Clean and Press", category: "Kettlebell", muscleGroup: "shoulders", muscles: ["shoulders", "back", "core"], instructions: "Clean kettlebell to rack position.\nPress overhead.\nLower to clean position.\nReturn to start.", tips: "Full body power movement. Great for conditioning." },
  { name: "Step-Up", category: "Dumbbell", muscleGroup: "quads", muscles: ["quads", "glutes"], instructions: "Hold dumbbells, step onto bench with one foot.\nDrive up through heel.\nStep down and repeat.", tips: "Great for unilateral leg strength." },
  { name: "Cable Kickback", category: "Cable", muscleGroup: "glutes", muscles: ["glutes"], instructions: "Attach ankle cuff to cable.\nKick leg back and up.\nSqueeze glute at top.\nReturn slowly.", tips: "Keep core braced. Don't rotate hips." },
  { name: "Donkey Calf Raise", category: "Bodyweight", muscleGroup: "calves", muscles: ["calves"], instructions: "Hinge forward at hips bracing on bench.\nRaise heels high.\nLower for full stretch.", tips: "Great calf stretch due to hip position." },
];

async function main() {
  console.log("Seeding exercises...");

  for (const ex of exercises) {
    const s = slug(ex.name);
    await prisma.exercise.upsert({
      where: { slug: s },
      update: {},
      create: {
        name: ex.name,
        slug: s,
        category: ex.category,
        muscleGroup: ex.muscleGroup,
        muscles: JSON.stringify(ex.muscles),
        instructions: ex.instructions,
        tips: ex.tips,
      },
    });
  }

  const passwordHash = await bcrypt.hash("demo1234", 12);
  await prisma.user.upsert({
    where: { email: "demo@lifty.app" },
    update: {},
    create: {
      email: "demo@lifty.app",
      name: "Demo User",
      passwordHash,
    },
  });

  console.log(`Seeded ${exercises.length} exercises and demo user`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
