import React, { useEffect, useState } from 'react';
import { Apple, AlertTriangle, Coffee, Sun, Soup, Check, X, RefreshCw } from 'lucide-react';
import { useSupabaseQuery } from '../../hooks/useSupabaseQuery';
import { Resident, Meal } from '../../types';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import StatusBadge from '../../components/shared/StatusBadge';

export const Meals: React.FC = () => {
  const { selectRecords, insertRecord, updateRecord, logSystemAction } = useSupabaseQuery();
  const [loading, setLoading] = useState(true);
  const [residents, setResidents] = useState<Resident[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);

  const loadMealsData = async () => {
    setLoading(true);
    const { data: res } = await selectRecords<Resident>('residents');
    const { data: mealLogs } = await selectRecords<Meal>('meals');

    setResidents(res);
    setMeals(mealLogs);
    setLoading(false);
  };

  useEffect(() => {
    loadMealsData();
  }, []);

  const getMealForToday = (residentId: string): Meal | undefined => {
    const todayStr = new Date().toISOString().split('T')[0];
    return meals.find(m => m.resident_id === residentId && m.date === todayStr);
  };

  const handleUpdateStatus = async (
    residentId: string,
    mealType: 'breakfast' | 'lunch' | 'dinner',
    currentStatus: 'pending' | 'completed' | 'missed'
  ) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const existingMeal = getMealForToday(residentId);
    
    // Toggle cycle: pending -> completed -> missed -> pending
    let nextStatus: 'pending' | 'completed' | 'missed' = 'completed';
    if (currentStatus === 'completed') nextStatus = 'missed';
    else if (currentStatus === 'missed') nextStatus = 'pending';

    const updatePayload: any = {};
    updatePayload[`${mealType}_status`] = nextStatus;

    const resident = residents.find(r => r.id === residentId);
    const rName = resident ? resident.name : 'Resident';

    if (existingMeal) {
      // Perform UPDATE
      await updateRecord('meals', existingMeal.id, updatePayload);
    } else {
      // Perform INSERT
      const insertPayload = {
        resident_id: residentId,
        date: todayStr,
        breakfast_status: 'pending',
        lunch_status: 'pending',
        dinner_status: 'pending',
        diet_restrictions: '',
        special_instructions: '',
        ...updatePayload
      };
      await insertRecord('meals', insertPayload);
    }

    logSystemAction(`Updated dining logs: ${rName} - ${mealType.toUpperCase()} marked as ${nextStatus.toUpperCase()}`);
    
    // Reload meal logs
    const { data: updatedMeals } = await selectRecords<Meal>('meals');
    setMeals(updatedMeals);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-black text-zinc-900 tracking-tight">Meal Coordination Board</h1>
          <p className="text-zinc-500 text-xs mt-0.5 font-medium">Coordinate nutritional dining checklist and dietary alerts.</p>
        </div>
      </div>

      {/* Daily Banner */}
      <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-3.5 flex items-center gap-2 text-xs text-zinc-500 font-semibold">
        <Apple className="w-4 h-4 text-teal-600" />
        <span>Today's Meal Calendar: <strong className="text-zinc-800 font-bold">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</strong></span>
      </div>

      {/* Grid checklist sheets */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
        </div>
      ) : residents.length === 0 ? (
        <Card className="text-center py-16 text-zinc-500 text-sm border-dashed">
          No residents available in database. Add profiles first.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {residents.map((res) => {
            const meal = getMealForToday(res.id);
            const bStatus = meal?.breakfast_status || 'pending';
            const lStatus = meal?.lunch_status || 'pending';
            const dStatus = meal?.dinner_status || 'pending';

            return (
              <Card key={res.id} hoverable className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5">
                {/* Resident Details */}
                <div className="flex items-start gap-4">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                      <span className="font-bold text-zinc-900 text-sm">{res.name}</span>
                      <Badge variant="neutral" className="px-1.5 py-0.2 rounded text-[10px]">Room {res.room_number}</Badge>
                    </div>

                    {/* Dietary Warning notifications */}
                    {meal?.diet_restrictions ? (
                      <div className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded font-bold w-fit">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>Dietary Alert: {meal.diet_restrictions}</span>
                      </div>
                    ) : (
                      <span className="text-[11px] text-zinc-400 font-medium">Standard nutritional dining menu</span>
                    )}
                  </div>
                </div>

                {/* Meal log check controls */}
                <div className="grid grid-cols-3 gap-3 w-full md:w-auto shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-zinc-100">
                  {/* Breakfast */}
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] text-zinc-400 font-bold uppercase flex items-center gap-0.5">
                      <Coffee className="w-3 h-3 text-zinc-400" /> Breakfast
                    </span>
                    <button
                      onClick={() => handleUpdateStatus(res.id, 'breakfast', bStatus)}
                      className="focus:outline-none w-full"
                    >
                      <StatusBadge status={bStatus} />
                    </button>
                  </div>

                  {/* Lunch */}
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] text-zinc-400 font-bold uppercase flex items-center gap-0.5">
                      <Sun className="w-3 h-3 text-zinc-400" /> Lunch
                    </span>
                    <button
                      onClick={() => handleUpdateStatus(res.id, 'lunch', lStatus)}
                      className="focus:outline-none w-full"
                    >
                      <StatusBadge status={lStatus} />
                    </button>
                  </div>

                  {/* Dinner */}
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] text-zinc-400 font-bold uppercase flex items-center gap-0.5">
                      <Soup className="w-3 h-3 text-zinc-400" /> Dinner
                    </span>
                    <button
                      onClick={() => handleUpdateStatus(res.id, 'dinner', dStatus)}
                      className="focus:outline-none w-full"
                    >
                      <StatusBadge status={dStatus} />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default Meals;
